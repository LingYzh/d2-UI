<script setup>
import { onMounted, onUnmounted, ref, useId, watch } from "vue";
import { mountPanelLayout } from "./panel-layout.js";

const props = defineProps({
    leftLabel: { type: String, default: "左侧面板" },
    rightLabel: { type: String, default: "右侧面板" },
    hidePanels: Boolean,
});
const id = useId();
const root = ref(null), left = ref(null), right = ref(null), center = ref(null);
let layout;
onMounted(() => {
    layout = mountPanelLayout(root.value, {
        left: left.value, center: center.value, right: right.value,
        leftLabel: props.leftLabel, rightLabel: props.rightLabel,
    });
    layout.setHidden(props.hidePanels);
});
watch(() => props.hidePanels, value => layout?.setHidden(value));
onUnmounted(() => layout?.destroy());
defineExpose({ closeDrawer: () => layout?.closeDrawer() });
</script>

<template>
    <div ref="root" class="fn-ui fn-workspace">
        <div :id="id + '-left'" ref="left" class="fn-workspace-left"><slot name="left" /></div>
        <div ref="center" class="fn-workspace-center"><slot /></div>
        <div :id="id + '-right'" ref="right" class="fn-workspace-right"><slot name="right" /></div>
    </div>
</template>
