<script setup>
import { onMounted, onUnmounted, ref } from "vue";

const props = defineProps({
    both: Boolean,
    viewportClass: { type: String, default: "" },
    contentClass: { type: String, default: "" },
});

const viewport = ref(null);
const content = ref(null);

const hasY = ref(false);
const hasX = ref(false);
const thumbH = ref(0);
const thumbY = ref(0);
const thumbW = ref(0);
const thumbX = ref(0);
const active = ref(false);
const dragging = ref(null);

const MIN_THUMB = 28;
const TRACK_PAD = 3;

let hideTimer = 0;
let observer = null;
let dragStart = 0;
let dragScroll = 0;

function measure() {
    const el = viewport.value;
    if (!el) return;

    const ch = el.clientHeight;
    const sh = el.scrollHeight;
    const maxY = sh - ch;
    if (maxY > 1) {
        const trackH = Math.max(0, ch - TRACK_PAD * 2);
        const size = Math.max(MIN_THUMB, Math.min(trackH, (ch / sh) * trackH));
        const travel = Math.max(0, trackH - size);
        hasY.value = true;
        thumbH.value = size;
        thumbY.value = TRACK_PAD + (el.scrollTop / maxY) * travel;
    } else {
        hasY.value = false;
        thumbH.value = 0;
        thumbY.value = TRACK_PAD;
    }

    if (props.both) {
        const cw = el.clientWidth;
        const sw = el.scrollWidth;
        const maxX = sw - cw;
        if (maxX > 1) {
            const trackW = Math.max(0, cw - TRACK_PAD * 2 - (hasY.value ? 8 : 0));
            const size = Math.max(MIN_THUMB, Math.min(trackW, (cw / sw) * trackW));
            const travel = Math.max(0, trackW - size);
            hasX.value = true;
            thumbW.value = size;
            thumbX.value = TRACK_PAD + (el.scrollLeft / maxX) * travel;
        } else {
            hasX.value = false;
            thumbW.value = 0;
            thumbX.value = TRACK_PAD;
        }
    }
}

function pulse() {
    active.value = true;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
        if (!dragging.value) active.value = false;
    }, 1000);
}

function onScroll() {
    measure();
    pulse();
}

function startDrag(axis, e) {
    if (e.button !== 0 || !viewport.value) return;
    e.preventDefault();
    e.stopPropagation();
    dragging.value = axis;
    active.value = true;
    clearTimeout(hideTimer);
    dragStart = axis === "y" ? e.clientY : e.clientX;
    dragScroll = axis === "y" ? viewport.value.scrollTop : viewport.value.scrollLeft;
    e.currentTarget.setPointerCapture(e.pointerId);
}

function onDragMove(axis, e) {
    if (dragging.value !== axis || !viewport.value) return;
    const el = viewport.value;
    if (axis === "y") {
        const trackH = Math.max(1, el.clientHeight - TRACK_PAD * 2 - thumbH.value);
        const maxY = Math.max(0, el.scrollHeight - el.clientHeight);
        el.scrollTop = dragScroll + ((e.clientY - dragStart) / trackH) * maxY;
    } else {
        const trackW = Math.max(1, el.clientWidth - TRACK_PAD * 2 - (hasY.value ? 8 : 0) - thumbW.value);
        const maxX = Math.max(0, el.scrollWidth - el.clientWidth);
        el.scrollLeft = dragScroll + ((e.clientX - dragStart) / trackW) * maxX;
    }
}

function stopDrag(e) {
    if (!dragging.value) return;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragging.value = null;
    pulse();
}

function onTrackClick(axis, e) {
    const el = viewport.value;
    if (!el || e.target !== e.currentTarget) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (axis === "y") {
        const ratio = (e.clientY - rect.top - thumbH.value / 2) / Math.max(1, rect.height - thumbH.value);
        el.scrollTo({
            top: Math.max(0, Math.min(1, ratio)) * (el.scrollHeight - el.clientHeight),
            behavior: "smooth",
        });
    } else {
        const ratio = (e.clientX - rect.left - thumbW.value / 2) / Math.max(1, rect.width - thumbW.value);
        el.scrollTo({
            left: Math.max(0, Math.min(1, ratio)) * (el.scrollWidth - el.clientWidth),
            behavior: "smooth",
        });
    }
}

onMounted(() => {
    measure();
    observer = new ResizeObserver(measure);
    if (viewport.value) observer.observe(viewport.value);
    if (content.value) observer.observe(content.value);
});

onUnmounted(() => {
    observer?.disconnect();
    clearTimeout(hideTimer);
});
</script>

<template>
    <div class="os-host" :class="{ 'os-active': active, 'os-dragging': !!dragging, 'os-both': both }">
        <div
            ref="viewport"
            class="os-viewport"
            :class="[viewportClass, { 'os-viewport-both': both }]"
            @scroll.passive="onScroll"
        >
            <div ref="content" class="os-content" :class="contentClass">
                <slot></slot>
            </div>
        </div>

        <div v-if="hasY" class="os-track os-track-y" aria-hidden="true" @pointerdown="onTrackClick('y', $event)">
            <span
                class="os-thumb os-thumb-y"
                data-resize-axis="y"
                :class="{ dragging: dragging === 'y' }"
                :style="{ height: thumbH + 'px', transform: `translate3d(0,${thumbY}px,0)` }"
                @pointerdown="startDrag('y', $event)"
                @pointermove="onDragMove('y', $event)"
                @pointerup="stopDrag"
                @pointercancel="stopDrag"
            ></span>
        </div>

        <div
            v-if="both && hasX"
            class="os-track os-track-x"
            aria-hidden="true"
            @pointerdown="onTrackClick('x', $event)"
        >
            <span
                class="os-thumb os-thumb-x"
                data-resize-axis="x"
                :class="{ dragging: dragging === 'x' }"
                :style="{ width: thumbW + 'px', transform: `translate3d(${thumbX}px,0,0)` }"
                @pointerdown="startDrag('x', $event)"
                @pointermove="onDragMove('x', $event)"
                @pointerup="stopDrag"
                @pointercancel="stopDrag"
            ></span>
        </div>
    </div>
</template>
