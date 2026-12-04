<script setup>
import { onMounted, ref } from "vue";

const props = defineProps({
    duration: { type: Number, default: 860 },
    enabled: { type: Boolean, default: true },
});

const emit = defineEmits(["done"]);
const active = ref(props.enabled);

onMounted(() => {
    if (!props.enabled) {
        return;
    }
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
        active.value = false;
        emit("done");
        return;
    }
    setTimeout(() => {
        active.value = false;
        emit("done");
    }, props.duration);
});
</script>

<template>
    <div v-if="active" class="d-arrival" :style="{ '--d-arrive-ms': `${duration}ms` }" aria-hidden="true">
        <svg viewBox="0 0 140 140">
            <g class="d-arrival-lines">
                <circle cx="70" cy="70" r="42" />
                <circle cx="70" cy="70" r="48" />
                <circle cx="70" cy="70" r="52" />
                <path d="M2 30l136 80M2 110l136-80M2 70h136M70 2v136M26 26l88 88M114 26l-88 88" />
            </g>
            <g class="d-arrival-morph d-m1">
                <path d="m70 40-17 30h34zm-19 33-17 29h34zm38 0-17 29h34z" />
            </g>
            <g class="d-arrival-morph d-m2">
                <path d="m70 39 22 13-22 13-22-13zm-23 16 20 12v27L47 82zm46 0v27L73 94V67z" />
            </g>
            <g class="d-arrival-morph d-m3">
                <path
                    d="M43 44h13l14 13 14-13h13L70 70zm0 17h13l14 13 14-13h13L70 87zm0 17h13l14 13 14-13h13l-27 26z"
                />
            </g>
        </svg>
    </div>
</template>

<style scoped>
.d-arrival {
    position: absolute;
    inset: 0;
    z-index: var(--d-z-arrival);
    display: grid;
    place-items: center;
    pointer-events: none;
    background: radial-gradient(ellipse at center, #1b222c 0%, #0f1318 72%);
    animation: d-arrive-fade var(--d-arrive-ms) ease-out forwards;
}

.d-arrival svg {
    width: 118px;
    overflow: visible;
}

.d-arrival-lines {
    stroke: rgba(215, 224, 220, 0.72);
    stroke-width: 0.65;
    fill: none;
    transform-origin: center;
    animation: d-arrive-contract calc(var(--d-arrive-ms) * 0.88) var(--d-ease) both;
}

.d-arrival-morph {
    fill: #f3efe4;
    opacity: 0;
    animation: d-arrive-flash calc(var(--d-arrive-ms) * 0.3) ease both;
}

.d-m2 {
    animation-delay: calc(var(--d-arrive-ms) * 0.25);
}

.d-m3 {
    animation-delay: calc(var(--d-arrive-ms) * 0.5);
}

@keyframes d-arrive-fade {
    0%,
    74% {
        opacity: 1;
    }
    100% {
        opacity: 0;
    }
}

@keyframes d-arrive-flash {
    0%,
    100% {
        opacity: 0;
    }
    18%,
    80% {
        opacity: 0.96;
    }
}

@keyframes d-arrive-contract {
    from {
        transform: scale(2.5) rotate(-28deg);
        opacity: 0.15;
    }
    to {
        transform: scale(0.94) rotate(0deg);
        opacity: 0.82;
    }
}
</style>
