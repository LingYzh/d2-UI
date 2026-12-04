import { onMounted, onUnmounted, reactive, ref, watch } from "vue";

const INTERACTIVE_SELECTOR =
    'button:not(:disabled), a[href], [role="button"], [data-d-interactive], input, select, textarea, summary';

/**
 * 《命运2》双模光标引擎
 * - pc: 9.7.0.7 实机纯白锐利三角箭头（默认）
 * - ring: 经典《命运2》手柄半透明双环磁吸光标（带真实阻尼吸附与悬停扩张/按下微缩态）
 * - native: 系统原生光标
 */
export function useDestinyCursor(options = {}) {
    const mode = ref(options.initialMode || "pc");
    const onHoverChange = options.onHoverInteractive;

    const cursor = reactive({
        x: -100,
        y: -100,
        visible: false,
        over: false,
        pressed: false,
        magnetRatio: 0,
    });

    let rawX = -100;
    let rawY = -100;
    let displayX = -100;
    let displayY = -100;
    let hasPosition = false;
    let hoveredEl = null;
    let rafId = 0;
    let reducedMotion = false;

    function findInteractive(target) {
        if (!target || typeof target.closest !== "function") {
            return null;
        }
        const el = target.closest(INTERACTIVE_SELECTOR);
        if (!el || el.getAttribute("aria-disabled") === "true") {
            return null;
        }
        return el;
    }

    function computeTargetPosition() {
        if (!hoveredEl || !hoveredEl.isConnected || mode.value !== "ring" || reducedMotion) {
            cursor.magnetRatio = 0;
            return { tx: rawX, ty: rawY };
        }

        const rect = hoveredEl.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) {
            cursor.magnetRatio = 0;
            return { tx: rawX, ty: rawY };
        }

        // 真实的棒鸡手柄磁吸阻尼：在控件范围内降低相对中心的位移增益，形成柔顺的粘滞聚焦手感
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = rawX - cx;
        const dy = rawY - cy;

        // 对大面积按钮限制最大拉偏像素，对小装备格/节点保持自然居中吸附
        const pullFactor = rect.width <= 120 && rect.height <= 120 ? 0.24 : 0.14;
        const maxPull = 14;
        const offsetX = Math.max(-maxPull, Math.min(maxPull, -dx * pullFactor));
        const offsetY = Math.max(-maxPull, Math.min(maxPull, -dy * pullFactor));

        cursor.magnetRatio = 1;
        return {
            tx: rawX + offsetX,
            ty: rawY + offsetY,
        };
    }

    function tick() {
        rafId = 0;
        if (mode.value !== "ring" || !cursor.visible) {
            return;
        }

        const { tx, ty } = computeTargetPosition();
        const follow = reducedMotion ? 1 : cursor.over ? 0.32 : 0.48;

        displayX += (tx - displayX) * follow;
        displayY += (ty - displayY) * follow;

        cursor.x = displayX;
        cursor.y = displayY;

        if (Math.abs(tx - displayX) > 0.15 || Math.abs(ty - displayY) > 0.15) {
            rafId = requestAnimationFrame(tick);
        } else {
            displayX = tx;
            displayY = ty;
            cursor.x = tx;
            cursor.y = ty;
        }
    }

    function schedule() {
        if (!rafId && mode.value === "ring" && cursor.visible && typeof requestAnimationFrame === "function") {
            rafId = requestAnimationFrame(tick);
        }
    }

    function updateHover(el) {
        if (el === hoveredEl) {
            return;
        }
        hoveredEl = el;
        const nextOver = Boolean(el);
        cursor.over = nextOver;
        if (nextOver && typeof onHoverChange === "function") {
            onHoverChange(el);
        }
        schedule();
    }

    function handlePointerMove(event) {
        if (event.pointerType === "touch") {
            cursor.visible = false;
            updateHover(null);
            return;
        }
        rawX = event.clientX;
        rawY = event.clientY;

        if (!hasPosition) {
            hasPosition = true;
            displayX = rawX;
            displayY = rawY;
            cursor.x = rawX;
            cursor.y = rawY;
        }

        cursor.visible = true;
        updateHover(findInteractive(event.target));
        schedule();
    }

    function handlePointerDown(event) {
        if (event.pointerType === "touch") {
            return;
        }
        cursor.pressed = true;
    }

    function handlePointerUp() {
        cursor.pressed = false;
    }

    function handleLeave() {
        cursor.visible = false;
        cursor.pressed = false;
        updateHover(null);
    }

    function setMode(nextMode) {
        if (["pc", "ring", "native"].includes(nextMode)) {
            mode.value = nextMode;
        }
    }

    function cycleMode() {
        const order = ["pc", "ring", "native"];
        const next = order[(order.indexOf(mode.value) + 1) % order.length];
        mode.value = next;
        return next;
    }

    watch(mode, (val) => {
        if (val === "ring" && hasPosition) {
            displayX = rawX;
            displayY = rawY;
            cursor.x = rawX;
            cursor.y = rawY;
            schedule();
        }
    });

    onMounted(() => {
        if (typeof window !== "undefined" && window.matchMedia) {
            reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        }
        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        window.addEventListener("pointerdown", handlePointerDown, { passive: true });
        window.addEventListener("pointerup", handlePointerUp, { passive: true });
        window.addEventListener("blur", handleLeave, { passive: true });
        document.addEventListener("mouseleave", handleLeave, { passive: true });
    });

    onUnmounted(() => {
        if (rafId) {
            cancelAnimationFrame(rafId);
        }
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerdown", handlePointerDown);
        window.removeEventListener("pointerup", handlePointerUp);
        window.removeEventListener("blur", handleLeave);
        document.removeEventListener("mouseleave", handleLeave);
    });

    return {
        mode,
        cursor,
        setMode,
        cycleMode,
    };
}
