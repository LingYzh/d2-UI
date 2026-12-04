<script setup>
import { onMounted, onUnmounted, ref, watchPostEffect } from "vue";
import CursorGlyph from "./CursorGlyph.vue";

const props = defineProps({
    crossSurface: String,
    selectSurface: String,
    dragSurface: String,
    passthroughSurface: String,
    global: Boolean,
    size: { type: Number, default: 28 },
});

const ring = ref(null);
const kind = ref("idle");
const axis = ref("x");
const pressed = ref(false);
const echoX = ref(0);
const echoY = ref(0);

const fine = window.matchMedia("(any-pointer: fine)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let host;
let lastPoint = null;
let echoPoint = null;
let held = null;
let heldAxis = "x";
let frame = 0;
let echoFrame = 0;
let dialogObserver = null;

function clamp(value, limit) {
    return Math.max(-limit, Math.min(limit, value));
}

function elevateToTopLayer() {
    const el = ring.value;
    if (!el || typeof el.showPopover !== "function") return;
    try {
        if (el.matches(":popover-open")) el.hidePopover();
        el.showPopover();
    } catch {
        // 降级依赖 z-index: 9999
    }
}

function ensureTopLayer() {
    const el = ring.value;
    if (!el || typeof el.showPopover !== "function") return;
    try {
        if (!el.matches(":popover-open")) el.showPopover();
    } catch {
        // 降级依赖 z-index: 9999
    }
}

function stopEcho() {
    cancelAnimationFrame(echoFrame);
    echoFrame = 0;
    echoX.value = 0;
    echoY.value = 0;
}

// 仅对外层回声环施加极轻盈的空气尾随偏移，主环与核心锚点始终 1:1 锁定真实落点
function stepEcho() {
    echoFrame = 0;
    if (!lastPoint || !echoPoint || reducedMotion.matches) {
        stopEcho();
        return;
    }
    echoPoint[0] += (lastPoint[0] - echoPoint[0]) * 0.24;
    echoPoint[1] += (lastPoint[1] - echoPoint[1]) * 0.24;
    const dx = echoPoint[0] - lastPoint[0];
    const dy = echoPoint[1] - lastPoint[1];
    if (Math.hypot(dx, dy) < 0.06) {
        echoPoint[0] = lastPoint[0];
        echoPoint[1] = lastPoint[1];
        echoX.value = 0;
        echoY.value = 0;
        return;
    }
    echoX.value = clamp(dx * 0.36, 3.4);
    echoY.value = clamp(dy * 0.36, 3.4);
    echoFrame = requestAnimationFrame(stepEcho);
}

function classify(target) {
    if (!target || target.nodeType !== 1) return "idle";
    const sample = target.closest("[data-cursor-sample]");
    if (sample) return sample.dataset.cursorSample;
    if (target.closest(":disabled,[aria-disabled=true]")) return "disabled";
    if (target.closest("[data-resize-axis],.color-hue,input[type=range],[draggable=true],.scroll-track,.scroll-track i"))
        return "drag";
    if (props.dragSurface && target.closest(props.dragSurface)) return "drag";
    if (target.closest(".color-sv")) return "cross";
    if (props.crossSurface && target.closest(props.crossSurface)) return "cross";
    if (
        target.closest(
            "textarea,input:not([type]),input[type=text],input[type=url],input[type=search],input[type=number],[contenteditable=true]",
        )
    )
        return "text";
    if (props.selectSurface && target.closest(props.selectSurface)) return "pointer";
    return target.closest(
        "button,a[href],summary,input,select,label[for],label:has(input[type=checkbox]),[role=option],[role=menuitem],[role=tab]",
    )
        ? "pointer"
        : "idle";
}

function detectAxis(target) {
    const el = target?.closest?.("[data-resize-axis]");
    if (el) return el.dataset.resizeAxis || "x";
    if (target?.closest?.(".scroll-track.y")) return "y";
    return "x";
}

function paint(target) {
    kind.value = held === "cross" || held === "drag" ? held : classify(target);
    axis.value = held === "drag" ? heldAxis : kind.value === "drag" ? detectAxis(target) : "x";
    pressed.value = held === kind.value && ["pointer", "drag", "cross"].includes(held);
}

function hide() {
    held = null;
    heldAxis = "x";
    axis.value = "x";
    pressed.value = false;
    lastPoint = null;
    echoPoint = null;
    stopEcho();
    host?.classList.remove("fn-ring");
}

function inScope(target) {
    if (!target || target.nodeType !== 1) return false;
    if (props.passthroughSurface && target.closest(props.passthroughSurface)) return false;
    if (props.global) return true;
    return Boolean(host?.contains(target));
}

function pointer(e) {
    if (e.pointerType !== "mouse" || !fine.matches || !inScope(e.target)) {
        if (lastPoint) hide();
        return;
    }
    const firstEnter = !lastPoint;
    lastPoint = [e.clientX, e.clientY];
    if (firstEnter || !echoPoint || reducedMotion.matches) {
        echoPoint = [e.clientX, e.clientY];
        echoX.value = 0;
        echoY.value = 0;
    } else if (!echoFrame) {
        echoFrame = requestAnimationFrame(stepEcho);
    }
    if (e.type === "pointerdown" && e.button === 0) {
        held = classify(e.target);
        heldAxis = detectAxis(e.target);
    }
    if (!(e.buttons & 1)) {
        held = null;
        heldAxis = "x";
    }
    ring.value.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
    paint(e.target);
    host?.classList.add("fn-ring");
    ensureTopLayer();
}

function refresh() {
    cancelAnimationFrame(frame);
    if (lastPoint)
        frame = requestAnimationFrame(() => {
            if (lastPoint) paint(document.elementFromPoint(...lastPoint));
        });
}

watchPostEffect(() => {
    void props.crossSurface;
    void props.selectSurface;
    void props.dragSurface;
    void props.passthroughSurface;
    refresh();
});

function key(e) {
    if (e.key === "Escape") held = null;
    refresh();
}

function leave(e) {
    if (!e.relatedTarget) hide();
}

function onMotionChange() {
    if (reducedMotion.matches) stopEcho();
}

function onTopLayerToggle(e) {
    if (e.target !== ring.value && e.newState === "open") {
        elevateToTopLayer();
    }
}

onMounted(() => {
    host = props.global ? document.documentElement : ring.value.closest(".fn-ui") || document.documentElement;
    if (props.global) {
        // 当页面打开 <dialog>.showModal() 或其它 popover 进入 Top Layer 时，自动把光标置顶在最上方
        dialogObserver = new MutationObserver((records) => {
            for (const rec of records) {
                if (rec.target.tagName === "DIALOG" && rec.target.hasAttribute("open")) {
                    elevateToTopLayer();
                }
            }
        });
        dialogObserver.observe(document.body, { attributes: true, attributeFilter: ["open"], subtree: true });
        document.addEventListener("toggle", onTopLayerToggle, true);
    }
    for (const event of ["pointermove", "pointerdown", "pointerup", "pointerover"])
        document.addEventListener(event, pointer, true);
    document.addEventListener("pointerout", leave);
    document.addEventListener("pointercancel", hide);
    document.addEventListener("keydown", key);
    document.addEventListener("scroll", refresh, true);
    window.addEventListener("blur", hide);
    fine.addEventListener("change", hide);
    reducedMotion.addEventListener("change", onMotionChange);
});

onUnmounted(() => {
    dialogObserver?.disconnect();
    document.removeEventListener("toggle", onTopLayerToggle, true);
    for (const event of ["pointermove", "pointerdown", "pointerup", "pointerover"])
        document.removeEventListener(event, pointer, true);
    document.removeEventListener("pointerout", leave);
    document.removeEventListener("pointercancel", hide);
    document.removeEventListener("keydown", key);
    document.removeEventListener("scroll", refresh, true);
    window.removeEventListener("blur", hide);
    fine.removeEventListener("change", hide);
    reducedMotion.removeEventListener("change", onMotionChange);
    cancelAnimationFrame(frame);
    stopEcho();
    hide();
});
</script>

<template>
    <div ref="ring" class="cursor-ring" popover="manual" aria-hidden="true">
        <CursorGlyph :kind="kind" :axis="axis" :pressed="pressed" :size="size" :echo-x="echoX" :echo-y="echoY" />
    </div>
</template>

<style>
.cursor-ring,
.cursor-ring:popover-open {
    position: fixed;
    inset: auto;
    left: 0;
    top: 0;
    width: 22px;
    height: 22px;
    margin: -11px;
    padding: 0;
    border: 0;
    background: transparent;
    overflow: visible;
    display: grid;
    place-content: center;
    pointer-events: none;
    z-index: 9999;
    visibility: hidden;
}
.fn-ring .cursor-ring,
.fn-ring .cursor-ring:popover-open {
    visibility: visible;
}
.fn-ring,
.fn-ring * {
    cursor: none !important;
}
.fn-ui .d-btn:disabled {
    pointer-events: auto;
}
@media (forced-colors: active) {
    .fn-ring .cursor-ring,
    .fn-ring .cursor-ring:popover-open {
        visibility: hidden;
    }
    .fn-ring,
    .fn-ring * {
        cursor: revert !important;
    }
}
</style>
