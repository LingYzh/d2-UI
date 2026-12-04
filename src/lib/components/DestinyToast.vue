<script setup>
defineProps({
    message: { type: String, default: "" },
    tone: { type: String, default: "neutral" },
});
</script>

<template>
    <Transition name="d-toast-fade">
        <output v-if="message" class="d-toast" :class="`d-toast--${tone}`" aria-live="polite">
            <span class="d-toast-dot" aria-hidden="true">◈</span>
            <span>{{ message }}</span>
        </output>
    </Transition>
</template>

<style scoped>
.d-toast {
    position: absolute;
    left: 50%;
    bottom: 18px;
    z-index: var(--d-z-toast);
    transform: translateX(-50%);
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 9px 18px;
    background: rgba(18, 22, 27, 0.94);
    border-top: 2px solid var(--d-hairline-strong);
    border-inline: 1px solid var(--d-hairline);
    border-bottom: 1px solid var(--d-hairline);
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(10px);
    font-size: 12px;
    letter-spacing: 0.08em;
    color: var(--d-text);
    pointer-events: none;
    white-space: nowrap;
}

.d-toast--gold {
    border-top-color: var(--d-accent);
}

.d-toast--danger {
    border-top-color: var(--d-down);
}

.d-toast-dot {
    color: var(--d-accent);
    font-size: 11px;
}

.d-toast-fade-enter-active,
.d-toast-fade-leave-active {
    transition:
        opacity 180ms ease,
        transform 200ms var(--d-ease);
}

.d-toast-fade-enter-from,
.d-toast-fade-leave-to {
    opacity: 0;
    transform: translate(-50%, 6px);
}
</style>
