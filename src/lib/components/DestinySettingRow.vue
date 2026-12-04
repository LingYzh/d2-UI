<script setup>
import { useDestinyContext } from "../composables/useDestinyContext.js";

/**
 * 9.7.0.7 实机设置页风格通用行控件
 * 支持 type="select" (左右步进切换) | "toggle" (开关) | "range" (数值刻度条) | "slot" (自定义右侧)
 */
const props = defineProps({
    label: { type: String, required: true },
    description: { type: String, default: "" },
    type: { type: String, default: "select" }, // select | toggle | range | slot
    modelValue: { type: [String, Number, Boolean], default: "" },
    options: {
        type: Array,
        default: () => [], // [{ label, value }] 或字符串数组
    },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    unit: { type: String, default: "" },
});

const emit = defineEmits(["update:modelValue", "change"]);
const ctx = useDestinyContext();

function normalizedOptions() {
    return props.options.map((opt) => (typeof opt === "object" ? opt : { label: String(opt), value: opt }));
}

function currentLabel() {
    const list = normalizedOptions();
    const found = list.find((o) => o.value === props.modelValue);
    return found ? found.label : String(props.modelValue);
}

function stepSelect(delta) {
    const list = normalizedOptions();
    if (!list.length) {
        return;
    }
    const idx = list.findIndex((o) => o.value === props.modelValue);
    const next = list[((idx < 0 ? 0 : idx) + delta + list.length) % list.length];
    ctx.playSound("select");
    emit("update:modelValue", next.value);
    emit("change", next.value);
}

function toggleBool() {
    const next = !props.modelValue;
    ctx.playSound("select");
    emit("update:modelValue", next);
    emit("change", next);
}

function stepRange(delta) {
    const next = Math.max(props.min, Math.min(props.max, Number(props.modelValue) + delta * props.step));
    if (next === Number(props.modelValue)) {
        return;
    }
    ctx.playSound("select");
    emit("update:modelValue", next);
    emit("change", next);
}
</script>

<template>
    <div class="d-setting-row">
        <div class="d-setting-meta">
            <span class="d-setting-label">{{ label }}</span>
            <small v-if="description" class="d-setting-desc">{{ description }}</small>
        </div>

        <div class="d-setting-control">
            <template v-if="type === 'select'">
                <button type="button" class="d-step-btn" aria-label="上一项" @click="stepSelect(-1)">◀</button>
                <span class="d-setting-value">{{ currentLabel() }}</span>
                <button type="button" class="d-step-btn" aria-label="下一项" @click="stepSelect(1)">▶</button>
            </template>

            <template v-else-if="type === 'toggle'">
                <button
                    type="button"
                    class="d-toggle-btn"
                    :class="{ 'is-on': modelValue }"
                    :aria-pressed="modelValue ? 'true' : 'false'"
                    @click="toggleBool"
                >
                    <span>{{ modelValue ? "开" : "关" }}</span>
                </button>
            </template>

            <template v-else-if="type === 'range'">
                <button type="button" class="d-step-btn" aria-label="减少" @click="stepRange(-1)">−</button>
                <div class="d-range-track">
                    <i
                        :style="{
                            width: `${Math.max(0, Math.min(100, ((Number(modelValue) - min) / (max - min || 1)) * 100))}%`,
                        }"
                    ></i>
                </div>
                <span class="d-range-num d-tabular">{{ modelValue }}{{ unit }}</span>
                <button type="button" class="d-step-btn" aria-label="增加" @click="stepRange(1)">+</button>
            </template>

            <template v-else>
                <slot />
            </template>
        </div>
    </div>
</template>

<style scoped>
.d-setting-row {
    display: grid;
    grid-template-columns: 1fr minmax(220px, 340px);
    align-items: center;
    gap: 16px;
    min-height: 40px;
    padding: 5px 12px;
    background: rgba(20, 25, 31, 0.54);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    transition: background-color var(--d-dur-fast) ease;
}

.d-setting-row:hover {
    background: rgba(255, 255, 255, 0.08);
}

.d-setting-label {
    display: block;
    font-size: 13px;
    color: var(--d-text);
}

.d-setting-desc {
    display: block;
    margin-top: 2px;
    font-size: 11px;
    color: var(--d-text-dim);
}

.d-setting-control {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
}

.d-step-btn {
    width: 28px;
    height: 28px;
    display: grid;
    place-items: center;
    border: 1px solid var(--d-hairline);
    background: rgba(24, 30, 38, 0.72);
    font-size: 10px;
    color: var(--d-text-muted);
    transition:
        background-color 110ms ease,
        color 110ms ease;
}

.d-step-btn:hover {
    background: var(--d-bg-invert);
    color: var(--d-text-invert);
    border-color: var(--d-bg-invert);
}

.d-setting-value {
    flex: 1;
    min-width: 120px;
    height: 28px;
    display: grid;
    place-items: center;
    padding: 0 12px;
    border: 1px solid var(--d-hairline);
    background: rgba(16, 20, 26, 0.7);
    font-size: 12px;
    color: var(--d-text);
}

.d-toggle-btn {
    width: 100%;
    height: 28px;
    border: 1px solid var(--d-hairline);
    background: rgba(20, 25, 31, 0.75);
    font-size: 12px;
    letter-spacing: 0.14em;
    color: var(--d-text-muted);
    transition:
        background-color 130ms ease,
        color 130ms ease,
        border-color 130ms ease;
}

.d-toggle-btn.is-on,
.d-toggle-btn:hover {
    background: var(--d-bg-invert);
    color: var(--d-text-invert);
    border-color: var(--d-bg-invert);
}

.d-range-track {
    flex: 1;
    height: 6px;
    background: rgba(220, 226, 232, 0.18);
    overflow: hidden;
}

.d-range-track i {
    display: block;
    height: 100%;
    background: #ecece4;
    transition: width 140ms var(--d-ease);
}

.d-range-num {
    min-width: 44px;
    text-align: right;
    font-size: 12px;
    color: var(--d-text);
}

@media (max-width: 680px) {
    .d-setting-row {
        grid-template-columns: 1fr;
        gap: 8px;
        padding: 10px 12px;
    }
    .d-setting-control {
        justify-content: stretch;
    }
}
</style>
