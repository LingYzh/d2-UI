import { onMounted, onUnmounted, reactive, watch } from "vue";

/**
 * 2.5D 三层视差引擎（后景星轨 / 中景主体 / 前景 UI 控件）
 * 支持离开舞台或打开模态层时自动平滑归零，自动遵循 prefers-reduced-motion
 */
export function useDestinyParallax(stageRef, options = {}) {
    const orbitAmp = options.orbitAmp ?? 6;
    const midAmp = options.midAmp ?? 11;
    const uiAmp = options.uiAmp ?? 3.5;
    const lerpFactor = options.lerp ?? 0.14;

    const coords = reactive({
        orbitX: 0,
        orbitY: 0,
        midX: 0,
        midY: 0,
        uiX: 0,
        uiY: 0,
    });

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;
    let reducedMotion = false;
    let paused = false;

    function checkReducedMotion() {
        if (typeof window !== "undefined" && window.matchMedia) {
            reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        }
    }

    function applyToTarget() {
        coords.orbitX = -curX * orbitAmp;
        coords.orbitY = -curY * orbitAmp;
        coords.midX = -curX * midAmp;
        coords.midY = -curY * midAmp;
        coords.uiX = curX * uiAmp;
        coords.uiY = curY * uiAmp;

        const el = stageRef.value;
        if (el) {
            el.style.setProperty("--d-orbit-x", `${coords.orbitX.toFixed(2)}px`);
            el.style.setProperty("--d-orbit-y", `${coords.orbitY.toFixed(2)}px`);
            el.style.setProperty("--d-mid-x", `${coords.midX.toFixed(2)}px`);
            el.style.setProperty("--d-mid-y", `${coords.midY.toFixed(2)}px`);
            el.style.setProperty("--d-ui-x", `${coords.uiX.toFixed(2)}px`);
            el.style.setProperty("--d-ui-y", `${coords.uiY.toFixed(2)}px`);
        }
    }

    function step() {
        rafId = 0;
        const tx = reducedMotion || paused ? 0 : targetX;
        const ty = reducedMotion || paused ? 0 : targetY;

        curX += (tx - curX) * lerpFactor;
        curY += (ty - curY) * lerpFactor;

        if (Math.abs(tx - curX) < 0.002 && Math.abs(ty - curY) < 0.002) {
            curX = tx;
            curY = ty;
            applyToTarget();
            return;
        }

        applyToTarget();
        rafId = requestAnimationFrame(step);
    }

    function schedule() {
        if (!rafId && typeof requestAnimationFrame === "function") {
            rafId = requestAnimationFrame(step);
        }
    }

    function onPointerMove(event) {
        if (event.pointerType === "touch" || reducedMotion || paused) {
            return;
        }
        const el = stageRef.value;
        if (!el) {
            return;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) {
            return;
        }
        const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        targetX = Math.max(-1, Math.min(1, nx));
        targetY = Math.max(-1, Math.min(1, ny));
        schedule();
    }

    function reset() {
        targetX = 0;
        targetY = 0;
        schedule();
    }

    function setPaused(nextPaused) {
        paused = Boolean(nextPaused);
        if (paused) {
            reset();
        }
    }

    onMounted(() => {
        checkReducedMotion();
        applyToTarget();
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("blur", reset, { passive: true });
        document.addEventListener("mouseleave", reset, { passive: true });
    });

    onUnmounted(() => {
        if (rafId) {
            cancelAnimationFrame(rafId);
        }
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("blur", reset);
        document.removeEventListener("mouseleave", reset);
    });

    if (options.pausedRef) {
        watch(options.pausedRef, (val) => setPaused(val), { immediate: true });
    }

    return {
        coords,
        reset,
        setPaused,
    };
}
