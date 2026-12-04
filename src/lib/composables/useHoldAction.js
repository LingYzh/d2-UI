import { onUnmounted, ref } from "vue";

/**
 * 棒鸡标志性「长按确认充能进度条」交互 Hook
 * 适用于拆解装备、重置配置、购买物品、危险操作二次确认等场景
 */
export function useHoldAction(options = {}) {
    const duration = options.duration ?? 950;
    const charging = ref(false);
    const progress = ref(0);

    let rafId = 0;
    let startAt = 0;

    function cancel() {
        if (!charging.value) {
            return;
        }
        charging.value = false;
        progress.value = 0;
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
        }
        options.onCancel?.();
    }

    function step(now) {
        if (!charging.value) {
            return;
        }
        const elapsed = now - startAt;
        const ratio = Math.min(1, elapsed / duration);
        progress.value = ratio;

        if (ratio >= 1) {
            charging.value = false;
            progress.value = 0;
            rafId = 0;
            options.onComplete?.();
            return;
        }
        rafId = requestAnimationFrame(step);
    }

    function start() {
        if (charging.value) {
            return;
        }
        charging.value = true;
        progress.value = 0;
        startAt = performance.now();
        options.onStart?.();
        rafId = requestAnimationFrame(step);
    }

    onUnmounted(cancel);

    return {
        charging,
        progress,
        start,
        cancel,
    };
}
