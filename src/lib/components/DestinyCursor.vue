<script setup>
defineProps({
    x: { type: Number, default: -100 },
    y: { type: Number, default: -100 },
    visible: { type: Boolean, default: false },
    over: { type: Boolean, default: false },
    pressed: { type: Boolean, default: false },
});
</script>

<template>
    <div
        v-show="visible"
        class="d-cursor-ring-el"
        :class="{ 'is-over': over, 'is-pressed': pressed }"
        :style="{ transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)` }"
        aria-hidden="true"
    >
        <span class="d-cursor-halo"></span>
        <span class="d-cursor-outer"></span>
        <span class="d-cursor-core"></span>
    </div>
</template>

<style scoped>
.d-cursor-ring-el {
    position: fixed;
    top: 0;
    left: 0;
    z-index: var(--d-z-cursor);
    pointer-events: none;
    will-change: transform;
}

.d-cursor-halo,
.d-cursor-outer,
.d-cursor-core {
    position: absolute;
    top: 0;
    left: 0;
    border-radius: 50%;
    transform: translate(-50%, -50%);
    transition:
        width 150ms var(--d-ease-snap),
        height 150ms var(--d-ease-snap),
        opacity 150ms ease,
        border-color 150ms ease,
        background-color 150ms ease,
        transform 110ms var(--d-ease-snap);
}

/* 原版《命运2》手柄虚拟光标：通透半透明双层圆环 + 微弱中心锚点 */
.d-cursor-outer {
    width: 30px;
    height: 30px;
    border: 1.5px solid rgba(255, 255, 255, 0.78);
    background: radial-gradient(circle, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.06) 65%, transparent 100%);
    box-shadow:
        0 0 0 1px rgba(12, 16, 22, 0.45),
        inset 0 0 6px rgba(255, 255, 255, 0.18),
        0 2px 6px rgba(0, 0, 0, 0.35);
}

.d-cursor-halo {
    width: 38px;
    height: 38px;
    border: 1px solid rgba(255, 255, 255, 0.36);
    opacity: 0;
}

.d-cursor-core {
    width: 4px;
    height: 4px;
    background: rgba(255, 255, 255, 0.85);
    box-shadow: 0 0 4px rgba(0, 0, 0, 0.65);
}

/* 悬停可交互元素：外环微缩聚焦 + 次级外晕柔光亮起 */
.d-cursor-ring-el.is-over .d-cursor-outer {
    width: 26px;
    height: 26px;
    border-color: #ffffff;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.08) 70%, transparent 100%);
}

.d-cursor-ring-el.is-over .d-cursor-halo {
    width: 36px;
    height: 36px;
    opacity: 0.78;
}

.d-cursor-ring-el.is-over .d-cursor-core {
    width: 5px;
    height: 5px;
    background: #ffffff;
}

/* 按下瞬间清脆微缩 */
.d-cursor-ring-el.is-pressed .d-cursor-outer {
    transform: translate(-50%, -50%) scale(0.84);
}

.d-cursor-ring-el.is-pressed .d-cursor-halo {
    transform: translate(-50%, -50%) scale(0.9);
    opacity: 0.95;
}
</style>
