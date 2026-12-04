<script setup>
import {
    FnSegments,
    FnInput,
    FnIcon as UiIcon,
    FnSelect as FormSelect,
    FnRange as FormRange,
    FnColor as FormColor,
    FnSwitch as FormToggle,
    FnTextarea as FormTextarea,
    FnPanel,
} from "@destiny/editor/index.js";
import { ref } from "vue";
const fonts = [
    { value: "auto", label: "页面默认" },
    { value: "serif", label: "宋体 · 衬线" },
    { value: "sans", label: "黑体 · 无衬线" },
    { value: "mono", label: "等宽字体" },
];
const fits = [
    { value: "cover", label: "填满裁切" },
    { value: "contain", label: "完整显示" },
    { value: "fill", label: "拉伸填充" },
];
const weights = [
    { value: undefined, label: "默认" },
    { value: "500", label: "中等" },
    { value: "700", label: "粗体" },
];
defineProps({ layer: Object });
const emit = defineEmits(["edit", "end-edit"]);
const appearance = ref(true);
function commit(key, value, element) {
    emit("edit", key, value, element);
}
</script>
<template>
    <FnPanel class="right-panel" title="属性" aria-label="属性面板">
        <Transition
            name="detail"
            mode="out-in"
            @before-leave="
                (el) => {
                    el.inert = true;
                }
            "
        >
            <div :key="layer.id" class="inspector-body" @focusout="emit('end-edit')">
                <div class="inspector-title">
                    <span class="type-symbol"
                        ><UiIcon :name="layer.symbol" :size="19" :stroke-width="1.55"
                    /></span>
                    <div>
                        <small>{{ layer.type }}</small>
                        <h2>{{ layer.name }}</h2>
                    </div>
                </div>
                <section class="property-section">
                    <label
                        >图层名称<FnInput :model-value="layer.name" @change="commit('name', $event.target.value)"
                    /></label>
                    <label v-if="layer.text !== undefined"
                        >文本内容<FormTextarea
                            :rows="2"
                            :model-value="layer.text"
                            @input="(value, element) => commit('text', value, element)"
                        />
                    </label>
                    <div v-if="layer.box" class="dimensions">
                        {{ Math.round(layer.box.width) }} × {{ Math.round(layer.box.height) }} px
                    </div>
                </section>
                <section class="property-section">
                    <button class="section-toggle" :aria-expanded="appearance" @click="appearance = !appearance">
                        外观
                        <span class="section-toggle-icon"
                            ><UiIcon :name="appearance ? 'minus' : 'plus'" :size="13" :stroke-width="1.75"
                        /></span>
                    </button>
                    <Transition name="reveal"
                        ><div v-if="appearance" class="prop-grid">
                            <FormToggle
                                label="图层可见"
                                :model-value="layer.visible"
                                @update:model-value="commit('visible', $event)"
                            />
                            <FormSelect
                                v-if="layer.size"
                                label="字体"
                                :model-value="layer.family || 'auto'"
                                :options="fonts"
                                @update:model-value="commit('family', $event)"
                            />
                            <FormSelect
                                v-if="layer.id === 'image'"
                                label="图像适配"
                                :model-value="layer.fit || 'cover'"
                                :options="fits"
                                @update:model-value="commit('fit', $event)"
                            />
                            <label v-if="layer.size"
                                >字号
                                <span class="number-field"
                                    ><input
                                        aria-label="字号"
                                        type="number"
                                        min="10"
                                        max="90"
                                        :value="layer.size"
                                        @change="commit('size', $event.target.valueAsNumber)"
                                    />px</span
                                ></label
                            >
                            <div v-if="layer.color" class="color-prop">
                                <span class="control-label">颜色</span>
                                <FormColor
                                    aria-label="颜色"
                                    :model-value="layer.color"
                                    @input="(value, element) => commit('color', value, element)"
                                    @end="emit('end-edit')"
                                />
                            </div>
                            <div v-if="layer.size" class="font-options">
                                <div class="control-label">字重</div>
                                <FnSegments
                                    label="字重"
                                    :options="weights"
                                    :model-value="layer.weight"
                                    @update:model-value="commit('weight', $event)"
                                />
                                <label class="check-field"
                                    ><input
                                        type="checkbox"
                                        :checked="layer.italic || false"
                                        @change="commit('italic', $event.target.checked)"
                                    />斜体</label
                                >
                            </div>
                            <FormRange
                                class="opacity-prop"
                                label="不透明度"
                                :model-value="layer.opacity"
                                @input="(value, element) => commit('opacity', value, element)"
                                @commit="commit('opacity', $event)"
                                @end="emit('end-edit')"
                            /></div
                    ></Transition>
                </section>
                <section class="property-section">
                    <label class="note-label"
                        >区域提示词 <small>Markdown</small
                        ><FormTextarea
                            :rows="3"
                            :model-value="layer.note"
                            placeholder="记录这个区域的设计要求…"
                            @input="(value, element) => commit('note', value, element)"
                        />
                    </label>
                </section>
            </div>
        </Transition>
    </FnPanel>
</template>
