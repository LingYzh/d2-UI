<script setup>
import { ref } from "vue";

const props = defineProps({
    modelValue: { type: String, default: "" },
    rows: { type: [Number, String], default: 2 },
    placeholder: { type: String, default: "" },
    minHeight: { type: Number, default: 46 },
    maxHeight: { type: Number, default: 360 },
});

const emit = defineEmits(["update:modelValue", "input"]);

defineOptions({ inheritAttrs: false });
function onInput(e) {
    emit("update:modelValue", e.target.value);
    emit("input", e.target.value, e.target);
}

const area = ref(null);
const height = ref(null);
const resizing = ref(false);

let startY = 0;
let startHeight = 0;

function onResizeStart(e) {
    if (e.button !== 0 || !area.value) return;
    e.preventDefault();
    startY = e.clientY;
    startHeight = area.value.getBoundingClientRect().height;
    resizing.value = true;
    e.currentTarget.setPointerCapture(e.pointerId);
}

function onResizeMove(e) {
    if (!resizing.value) return;
    const next = Math.max(props.minHeight, Math.min(props.maxHeight, startHeight + (e.clientY - startY)));
    height.value = `${Math.round(next)}px`;
}

function onResizeEnd(e) {
    if (!resizing.value) return;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resizing.value = false;
}

function resetHeight() {
    height.value = null;
}
</script>

<template>
    <div class="textarea-shell" :class="{ resizing }">
        <textarea
            ref="area"
            v-bind="$attrs"
            :rows="rows"
            :value="modelValue"
            :placeholder="placeholder"
            :style="height ? { height } : undefined"
            @input="onInput"
        ></textarea>
        <span
            class="textarea-resizer"
            data-resize-axis="y"
            aria-hidden="true"
            title="上下拖拽调整高度（双击重置）"
            @pointerdown="onResizeStart"
            @pointermove="onResizeMove"
            @pointerup="onResizeEnd"
            @pointercancel="onResizeEnd"
            @dblclick="resetHeight"
        >
            <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.2">
                <path d="M9.5 3.5L3.5 9.5M9.5 7.5L7.5 9.5" stroke-linecap="round" />
            </svg>
        </span>
    </div>
</template>
