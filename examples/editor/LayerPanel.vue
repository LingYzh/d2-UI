<script setup>
import { FnIcon as UiIcon, FnPanel, FnButton as DestinyButton } from "@destiny/editor/index.js";
import { FnTabs } from "@destiny/editor/index.js";
import { ref, computed } from "vue";

const props = defineProps({ layers: Array, selected: String });
const emit = defineEmits(["select", "visibility"]);

const tabs = ["图层", "批注"];
const filter = ref("图层");
const tabDirection = ref("tab-next");
const expanded = ref(true);
const shown = computed(() => props.layers.filter((layer) => filter.value === "图层" || layer.note.trim()));

function switchTab(nextTab) {
    if (filter.value === nextTab) return;
    tabDirection.value = tabs.indexOf(nextTab) > tabs.indexOf(filter.value) ? "tab-next" : "tab-prev";
    filter.value = nextTab;
    expanded.value = true;
}
</script>

<template>
    <FnPanel class="left-panel" content-class="panel-content" aria-label="图层面板">
        <template #header>
            <FnTabs label="图层面板视图" :options="tabs" :model-value="filter" @update:model-value="switchTab" />
        </template>
        <Transition :name="tabDirection" mode="out-in">
            <div :key="filter" class="tab-pane">
                <p class="section-label">{{ filter === "图层" ? "页面结构" : "已添加批注" }}</p>
                <button class="tree-root" :aria-expanded="expanded" @click="expanded = !expanded">
                    <UiIcon name="chevron-down" :size="14" class="chevron" :class="{ closed: !expanded }" />
                    <UiIcon name="app-window" :size="14" class="page-symbol" />山茶系列
                </button>
                <Transition name="reveal">
                    <TransitionGroup v-if="expanded" name="layer-item" tag="div" class="layer-list">
                        <div
                            v-for="layer in shown"
                            :key="layer.id"
                            class="layer-row"
                            :class="{ picked: selected === layer.id, dim: !layer.visible }"
                        >
                            <DestinyButton
                                variant="plain"
                                size="sm"
                                block
                                :active="selected === layer.id"
                                :data-layer="layer.id"
                                @click="emit('select', layer.id)"
                            >
                                <UiIcon :name="layer.symbol" :size="14" class="layer-symbol" /><span>{{
                                    layer.name
                                }}</span>
                            </DestinyButton>
                            <button
                                class="visibility"
                                :aria-label="(layer.visible ? '隐藏' : '显示') + layer.name"
                                :aria-pressed="layer.visible"
                                @click="emit('visibility', layer.id)"
                            >
                                <UiIcon :name="layer.visible ? 'eye' : 'eye-off'" :size="14" :stroke-width="1.6" />
                            </button>
                        </div>
                        <p v-if="!shown.length" key="empty" class="empty">当前页面还没有批注</p>
                    </TransitionGroup>
                </Transition>
            </div>
        </Transition>
        <template #footer>
            {{ layers.length }} 个图层 <span>·</span> {{ layers.filter((l) => l.note.trim()).length }} 条批注
        </template>
    </FnPanel>
</template>
