import { inject, provide, ref } from "vue";

export const DESTINY_CONTEXT_KEY = Symbol("destiny-ui-context");

export function provideDestinyContext(context) {
    provide(DESTINY_CONTEXT_KEY, context);
    return context;
}

export function useDestinyContext() {
    const injected = inject(DESTINY_CONTEXT_KEY, null);
    if (injected) {
        return injected;
    }

    // 脱离 DestinyShell 单独使用单个组件时的安全降级实现
    const fallbackMuted = ref(false);
    const fallbackCursor = ref("pc");
    return {
        cursorMode: fallbackCursor,
        setCursorMode(val) {
            fallbackCursor.value = val;
        },
        cycleCursorMode() {
            const order = ["pc", "ring", "native"];
            fallbackCursor.value = order[(order.indexOf(fallbackCursor.value) + 1) % order.length];
            return fallbackCursor.value;
        },
        muted: fallbackMuted,
        toggleMute() {
            fallbackMuted.value = !fallbackMuted.value;
        },
        playSound() {},
        startChargeSound() {},
        stopChargeSound() {},
        notify() {},
    };
}
