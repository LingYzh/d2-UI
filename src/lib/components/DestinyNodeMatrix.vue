<script setup>
import { ref } from "vue";
import { useDestinyContext } from "../composables/useDestinyContext.js";

/**
 * 通用多列配置节点矩阵
 * - mode="columns": 多列直接展开（如武器 Perk 树：每列 2~3 个圆形节点直接点选切换）
 * - mode="picker": 单行插槽 + 点击展开浮层选择列表（如武器模组/着色器/分支技能/通用配置槽）
 */
const props = defineProps({
    columns: {
        type: Array,
        required: true,
        // [{ key, label, options: [{ label, desc?, icon? }] }]
    },
    modelValue: {
        type: Array,
        required: true, // 每列当前选中的 option index
    },
    mode: { type: String, default: "columns" }, // columns | picker
    shape: { type: String, default: "circle" }, // circle | square | diamond
    tone: { type: String, default: "arc" }, // arc | solar | neutral
});

const emit = defineEmits(["update:modelValue", "preview", "preview-end"]);
const ctx = useDestinyContext();

const openCol = ref(-1);

function pick(colIndex, optIndex) {
    const next = props.modelValue.slice();
    next[colIndex] = optIndex;
    ctx.playSound("equip");
    emit("update:modelValue", next);
    openCol.value = -1;
}

function togglePicker(colIndex) {
    ctx.playSound("select");
    openCol.value = openCol.value === colIndex ? -1 : colIndex;
}
</script>

<template>
    <div class="d-matrix" :class="[`d-matrix--${mode}`, `d-matrix--${shape}`, `d-matrix--${tone}`]">
        <!-- 直接展开多列节点（Perk 树） -->
        <template v-if="mode === 'columns'">
            <div v-for="(col, colIdx) in columns" :key="col.key || colIdx" class="d-matrix-col">
                <small class="d-matrix-label">{{ col.label }}</small>
                <div class="d-matrix-stack">
                    <button
                        v-for="(opt, optIdx) in col.options"
                        :key="optIdx"
                        type="button"
                        class="d-node"
                        :class="{ 'is-selected': modelValue[colIdx] === optIdx }"
                        :title="opt.label"
                        :aria-label="`${col.label}：${opt.label}`"
                        :aria-pressed="modelValue[colIdx] === optIdx ? 'true' : 'false'"
                        @click="pick(colIdx, optIdx)"
                        @pointerenter="emit('preview', { colIndex: colIdx, optIndex: optIdx, option: opt })"
                        @pointerleave="emit('preview-end')"
                        @focus="emit('preview', { colIndex: colIdx, optIndex: optIdx, option: opt })"
                        @blur="emit('preview-end')"
                    >
                        <span class="d-node-glyph" v-html="opt.icon || '◈'"></span>
                    </button>
                </div>
            </div>
        </template>

        <!-- 单行插槽 + 点击弹出配置选项 -->
        <template v-else>
            <div v-for="(col, colIdx) in columns" :key="col.key || colIdx" class="d-matrix-picker-wrap">
                <button
                    type="button"
                    class="d-picker-trigger"
                    :class="{ 'is-open': openCol === colIdx }"
                    :aria-expanded="openCol === colIdx ? 'true' : 'false'"
                    @click="togglePicker(colIdx)"
                    @pointerenter="
                        emit('preview', {
                            colIndex: colIdx,
                            optIndex: modelValue[colIdx] || 0,
                            option: col.options[modelValue[colIdx] || 0],
                        })
                    "
                    @pointerleave="emit('preview-end')"
                >
                    <span class="d-node is-selected">
                        <span
                            class="d-node-glyph"
                            v-html="col.options[modelValue[colIdx] || 0]?.icon || '◈'"
                        ></span>
                    </span>
                    <small class="d-matrix-label">{{ col.label }}</small>
                    <small class="d-matrix-val">{{ col.options[modelValue[colIdx] || 0]?.label }}</small>
                </button>

                <div v-if="openCol === colIdx" class="d-picker-pop" role="menu">
                    <div class="d-picker-pop-head">
                        <span>{{ col.label }}</span>
                        <button type="button" aria-label="关闭" @click="openCol = -1">×</button>
                    </div>
                    <button
                        v-for="(opt, optIdx) in col.options"
                        :key="optIdx"
                        type="button"
                        class="d-picker-opt"
                        :class="{ 'is-selected': modelValue[colIdx] === optIdx }"
                        @click="pick(colIdx, optIdx)"
                        @pointerenter="emit('preview', { colIndex: colIdx, optIndex: optIdx, option: opt })"
                        @pointerleave="emit('preview-end')"
                    >
                        <span class="d-picker-opt-icon" v-html="opt.icon || '◈'"></span>
                        <span class="d-picker-opt-copy">
                            <b>{{ opt.label }}</b>
                            <small v-if="opt.desc">{{ opt.desc }}</small>
                        </span>
                        <strong v-if="modelValue[colIdx] === optIdx">✓</strong>
                    </button>
                </div>
            </div>
        </template>
    </div>
</template>

<style scoped>
.d-matrix {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(68px, 1fr));
    gap: 12px;
}

.d-matrix-col,
.d-matrix-picker-wrap {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
}

.d-matrix-stack {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
}

.d-matrix-label {
    font-size: 10px;
    letter-spacing: 0.08em;
    color: var(--d-text-muted);
    white-space: nowrap;
}

.d-matrix-val {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 11px;
    color: var(--d-text);
}

.d-node {
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    border: 1.5px solid rgba(196, 212, 222, 0.56);
    background: rgba(29, 52, 74, 0.72);
    color: #ecf3f8;
    transition:
        transform 140ms var(--d-ease),
        background-color 140ms ease,
        border-color 140ms ease,
        box-shadow 140ms ease;
}

.d-matrix--circle .d-node {
    border-radius: 50%;
}

.d-matrix--square .d-node {
    border-radius: 2px;
}

.d-matrix--diamond .d-node {
    border-radius: 3px;
    transform: rotate(45deg) scale(0.84);
}

.d-matrix--diamond .d-node .d-node-glyph {
    transform: rotate(-45deg);
}

.d-matrix--solar .d-node {
    border-color: rgba(246, 206, 166, 0.75);
    background: linear-gradient(145deg, rgba(214, 126, 62, 0.85), rgba(132, 56, 32, 0.92));
    box-shadow: inset 0 0 0 2px rgba(68, 34, 24, 0.75);
}

.d-matrix--neutral .d-node {
    background: rgba(44, 52, 62, 0.82);
}

.d-node.is-selected {
    border: 2px solid #ffffff;
    background: #2f5c82;
    box-shadow: 0 0 0 2px rgba(132, 184, 216, 0.55);
}

.d-matrix--solar .d-node.is-selected {
    background: linear-gradient(145deg, #f0ab6a, #b24c28 72%);
    box-shadow: 0 0 12px rgba(244, 152, 72, 0.42);
}

.d-node:hover,
.d-picker-trigger:hover .d-node,
.d-picker-trigger.is-open .d-node {
    outline: 1.5px solid #ffffff;
    outline-offset: 3px;
    filter: brightness(1.16);
}

.d-node-glyph {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    font-size: 16px;
}

.d-node-glyph :deep(svg) {
    width: 100%;
    height: 100%;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
}

.d-picker-trigger {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    width: 100%;
}

.d-picker-pop {
    position: absolute;
    top: calc(100% + 8px);
    left: 50%;
    transform: translateX(-50%);
    z-index: 25;
    width: 224px;
    padding: 10px;
    background: rgba(18, 25, 34, 0.96);
    border: 1px solid var(--d-hairline-strong);
    box-shadow: 0 14px 32px rgba(0, 0, 0, 0.62);
    backdrop-filter: blur(12px);
}

.d-matrix-picker-wrap:last-child .d-picker-pop {
    left: auto;
    right: 0;
    transform: none;
}

.d-picker-pop-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 7px;
    margin-bottom: 6px;
    border-bottom: 1px solid var(--d-hairline);
    font-size: 11px;
    letter-spacing: 0.1em;
    color: var(--d-text-muted);
}

.d-picker-pop-head button {
    font-size: 18px;
    line-height: 1;
    padding: 0 4px;
}

.d-picker-opt {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 7px 6px;
    text-align: left;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    transition:
        background-color 110ms ease,
        color 110ms ease;
}

.d-picker-opt:last-child {
    border-bottom: 0;
}

.d-picker-opt:hover,
.d-picker-opt.is-selected {
    background: var(--d-bg-invert);
    color: var(--d-text-invert);
}

.d-picker-opt-icon {
    width: 24px;
    height: 24px;
    flex: none;
    display: grid;
    place-items: center;
    border: 1px solid currentColor;
    border-radius: 50%;
}

.d-picker-opt-icon :deep(svg) {
    width: 14px;
    height: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
}

.d-picker-opt-copy {
    min-width: 0;
    flex: 1;
}

.d-picker-opt-copy b {
    display: block;
    font-size: 12px;
    font-weight: 500;
}

.d-picker-opt-copy small {
    display: block;
    margin-top: 2px;
    font-size: 10px;
    opacity: 0.78;
}
</style>
