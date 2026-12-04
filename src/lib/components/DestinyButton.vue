<script setup>
import { computed } from "vue";
import "../styles/hover-frame.css";
import { useDestinyContext } from "../composables/useDestinyContext.js";
import { useHoldAction } from "../composables/useHoldAction.js";

const props = defineProps({
    type: {
        type: String,
        default: "button",
    },
    variant: {
        type: String,
        default: "default", // default | invert | ghost | text | plain | danger | exotic
    },
    size: {
        type: String,
        default: "md", // sm | md | lg
    },
    active: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    kbd: { type: String, default: "" },
    holdDuration: { type: Number, default: 0 },
    block: { type: Boolean, default: false },
    sound: { type: String, default: "select" },
});

const emit = defineEmits(["click", "hold-complete", "hold-cancel"]);
const ctx = useDestinyContext();

const isHold = computed(() => props.holdDuration > 0);

const hold = useHoldAction({
    duration: props.holdDuration || 950,
    onStart() {
        ctx.startChargeSound((props.holdDuration || 950) / 1000);
    },
    onCancel() {
        ctx.stopChargeSound();
        emit("hold-cancel");
    },
    onComplete() {
        ctx.stopChargeSound();
        emit("hold-complete");
    },
});

function onClick(event) {
    if (props.disabled || isHold.value) {
        return;
    }
    if (props.sound) {
        ctx.playSound(props.sound);
    }
    emit("click", event);
}

function onPointerDown(event) {
    if (props.disabled || !isHold.value) {
        return;
    }
    if (event.button !== 0 && event.pointerType === "mouse") {
        return;
    }
    event.preventDefault();
    hold.start();
}

function onPointerEnd() {
    if (isHold.value) {
        hold.cancel();
    }
}
</script>

<template>
    <button
        :type="type"
        class="d-btn"
        :class="[
            `d-btn--${variant}`,
            `d-btn--${size}`,
            {
                'is-active': active,
                'is-block': block,
                'is-charging': hold.charging.value,
            },
        ]"
        :disabled="disabled"
        :aria-pressed="active ? 'true' : undefined"
        @click="onClick"
        @pointerdown="onPointerDown"
        @pointerup="onPointerEnd"
        @pointerleave="onPointerEnd"
        @pointercancel="onPointerEnd"
    >
        <!-- 长按充能进度条（顶边亮线 + 背景推进） -->
        <span
            v-if="isHold"
            class="d-btn-charge-bar"
            :style="{ transform: `scaleX(${hold.progress.value})` }"
            aria-hidden="true"
        ></span>
        <span
            v-if="isHold"
            class="d-btn-charge-fill"
            :style="{ transform: `scaleX(${hold.progress.value})` }"
            aria-hidden="true"
        ></span>

        <span class="d-btn-content">
            <kbd v-if="kbd" class="d-btn-kbd">{{ kbd }}</kbd>
            <slot />
        </span>
    </button>
</template>

<style scoped>
.d-btn {
    position: relative;
    isolation: isolate;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid var(--d-hairline-strong);
    background: var(--fn-button-bg, rgba(28, 33, 40, 0.84));
    color: var(--d-text);
    transition:
        background-color var(--d-dur-fast) ease,
        color var(--d-dur-fast) ease,
        border-color var(--d-dur-fast) ease,
        transform 90ms ease;
}

.d-btn:not(:disabled):hover {
    background: var(--fn-button-hover, rgba(66, 73, 82, 0.9));
    border-color: #ffffff;
}

.d-btn:not(:disabled):active {
    transform: scale(0.98);
}

.d-btn:disabled {
    opacity: 0.42;
    pointer-events: none;
}

/* 尺寸 */
.d-btn--sm {
    min-height: 28px;
    padding: 4px 10px;
    font-size: 11px;
}

.d-btn--md {
    min-height: 34px;
    padding: 6px 14px;
    font-size: 12px;
}

.d-btn--lg {
    min-height: 42px;
    padding: 8px 18px;
    font-size: 13px;
    letter-spacing: 0.08em;
}

.d-btn.is-block {
    width: 100%;
    justify-content: flex-start;
}

/* 9.7.0.7 经典纯白反色按钮变体（设置页/抽屉/列表菜单专用） */
.d-btn--invert {
    border-color: var(--d-hairline);
    background: var(--fn-button-bg, rgba(25, 30, 36, 0.72));
}

.d-btn--invert:not(:disabled):hover,
.d-btn--invert.is-active {
    background: var(--d-bg-invert);
    color: var(--d-text-invert);
    border-color: var(--d-bg-invert);
}

.d-btn--invert:not(:disabled):hover :deep(kbd),
.d-btn--invert.is-active :deep(kbd) {
    border-color: rgba(22, 26, 31, 0.55);
    background: rgba(22, 26, 31, 0.08);
    color: var(--d-text-invert);
}

/* 幽灵按钮 */
:is(.d-btn--ghost, .d-btn--text, .d-btn--plain) {
    border-color: transparent;
    background: transparent;
}

:is(.d-btn--ghost, .d-btn--text, .d-btn--plain):not(:disabled):hover {
    background: var(--d-bg-hover-subtle);
    border-color: var(--d-hairline);
}

/* 危险/拆解按钮 */
.d-btn--danger {
    border-color: rgba(236, 126, 119, 0.55);
    background: rgba(62, 29, 30, 0.75);
}

.d-btn--danger:not(:disabled):hover {
    border-color: #f4a49c;
    background: rgba(98, 42, 40, 0.88);
}

/* 异域金按钮 */
.d-btn--exotic {
    border-color: var(--d-rarity-exotic-bar);
    background: rgba(127, 104, 45, 0.45);
    color: #fff6dc;
}

.d-btn--exotic:not(:disabled):hover {
    background: rgba(173, 142, 62, 0.72);
}

/* 激活指示线 */
.d-btn.is-active:not(.d-btn--invert) {
    border-color: var(--d-accent);
    box-shadow: inset 2px 0 0 var(--d-accent);
}

.d-btn-content {
    position: relative;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    gap: 7px;
}

.d-btn-charge-bar {
    position: absolute;
    left: 0;
    right: 0;
    top: -4px;
    height: 3px;
    transform-origin: left;
    background: linear-gradient(90deg, var(--d-danger-start), var(--d-danger-end) 84%, #ffffff);
    pointer-events: none;
}

.d-btn-charge-fill {
    position: absolute;
    inset: 0;
    z-index: 1;
    transform-origin: left;
    background: linear-gradient(90deg, rgba(168, 66, 60, 0.72), rgba(236, 126, 119, 0.65));
    pointer-events: none;
}
</style>
