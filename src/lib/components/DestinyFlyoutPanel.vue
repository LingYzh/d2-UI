<script setup>
import { nextTick, onMounted, onUnmounted, ref, watch } from "vue";

/**
 * 棒鸡双侧防遮挡悬浮飞出容器
 * - side="left": 备选网格向锚点左侧展开，详情卡片向锚点右侧（舞台内侧）展开
 * - side="right": 备选网格向锚点右侧展开，详情卡片向锚点左侧（舞台内侧）展开
 */
const props = defineProps({
    open: { type: Boolean, default: false },
    anchorEl: { type: Object, default: null },
    side: { type: String, default: "left" }, // left | right
    gridWidth: { type: Number, default: 238 },
    detailWidth: { type: Number, default: 340 },
    gap: { type: Number, default: 8 },
});

const emit = defineEmits(["pointerenter", "pointerleave", "close"]);

const containerRef = ref(null);
const gridRef = ref(null);
const detailRef = ref(null);

const isMobile = ref(false);
const gridStyle = ref({});
const detailStyle = ref({});

function reposition() {
    if (!props.open || !props.anchorEl || !containerRef.value) {
        return;
    }

    const host = containerRef.value.getBoundingClientRect();
    const anchor = props.anchorEl.getBoundingClientRect();

    const rw = host.width;
    const rh = host.height;
    const ax = anchor.left - host.left;
    const ay = anchor.top - host.top;
    const aw = anchor.width;

    isMobile.value = rw < 780;
    if (isMobile.value) {
        gridStyle.value = {};
        detailStyle.value = {};
        return;
    }

    const pad = 10;
    const leftSide = props.side === "left";
    const availLeft = Math.max(0, ax - props.gap - pad);
    const availRight = Math.max(0, rw - ax - aw - props.gap - pad);

    const gWidth = Math.min(props.gridWidth, leftSide ? availLeft : availRight);
    const dWidth = Math.min(props.detailWidth, leftSide ? availRight : availLeft);

    const gx = leftSide ? ax - props.gap - gWidth : ax + aw + props.gap;
    const dx = leftSide ? ax + aw + props.gap : ax - props.gap - dWidth;

    const gHeight = gridRef.value?.offsetHeight || 260;
    const dHeight = detailRef.value?.offsetHeight || 420;

    const gTop = Math.max(pad, Math.min(ay - 8, rh - gHeight - pad));
    const dTop = Math.max(pad, Math.min(ay - 8, rh - Math.min(dHeight, rh - pad * 2) - pad));

    gridStyle.value = {
        left: `${Math.round(gx)}px`,
        top: `${Math.round(gTop)}px`,
        width: `${Math.round(gWidth)}px`,
        maxHeight: `${Math.round(rh - pad * 2)}px`,
    };

    detailStyle.value = {
        left: `${Math.round(dx)}px`,
        top: `${Math.round(dTop)}px`,
        width: `${Math.round(dWidth)}px`,
        maxHeight: `${Math.round(rh - pad * 2)}px`,
    };
}

watch(
    () => [props.open, props.anchorEl, props.side],
    async () => {
        if (props.open) {
            await nextTick();
            reposition();
        }
    },
    { flush: "post" },
);

onMounted(() => {
    window.addEventListener("resize", reposition, { passive: true });
});

onUnmounted(() => {
    window.removeEventListener("resize", reposition);
});

defineExpose({ reposition });
</script>

<template>
    <div ref="containerRef" class="d-flyout-layer" :class="{ 'is-open': open }">
        <div
            v-if="open"
            class="d-flyout-layout"
            :class="[`is-${side}`, { 'is-mobile': isMobile }]"
            @pointerenter="emit('pointerenter', $event)"
            @pointerleave="emit('pointerleave', $event)"
        >
            <div v-if="$slots.grid" ref="gridRef" class="d-flyout-grid d-scroll" :style="gridStyle">
                <slot name="grid" />
            </div>

            <div v-if="$slots.detail" ref="detailRef" class="d-flyout-detail d-scroll" :style="detailStyle">
                <slot name="detail" />
            </div>
        </div>
    </div>
</template>

<style scoped>
.d-flyout-layer {
    position: absolute;
    inset: 0;
    z-index: var(--d-z-flyout);
    pointer-events: none;
}

.d-flyout-layout {
    position: absolute;
    inset: 0;
    pointer-events: none;
}

.d-flyout-grid,
.d-flyout-detail {
    position: absolute;
    pointer-events: auto;
    overflow-y: auto;
    animation: d-flyout-in 150ms var(--d-ease) both;
}

.d-flyout-grid {
    padding: 9px;
    background: linear-gradient(125deg, rgba(32, 37, 43, 0.94), rgba(22, 26, 32, 0.95));
    border: 1px solid var(--d-hairline-strong);
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.55);
    backdrop-filter: blur(12px);
}

@keyframes d-flyout-in {
    from {
        opacity: 0;
        transform: translateY(4px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.d-flyout-layout.is-mobile {
    inset: 10px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    pointer-events: auto;
}

.d-flyout-layout.is-mobile .d-flyout-grid,
.d-flyout-layout.is-mobile .d-flyout-detail {
    position: relative;
    left: auto;
    top: auto;
    width: 100%;
    max-height: none;
}

.d-flyout-layout.is-mobile .d-flyout-detail {
    flex: 1 1 0;
    min-height: 0;
}
</style>
