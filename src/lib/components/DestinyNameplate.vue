<script setup>
defineProps({
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    badge: { type: String, default: "" },
    metrics: {
        type: Array,
        default: () => [], // [{ icon: '✦', value: '1,286' }]
    },
    accent: { type: String, default: "#f2c373" },
    gradient: {
        type: String,
        default:
            "linear-gradient(118deg, #ac514a 0 22%, #be7148 22.1% 42%, #e0a049 42.2% 57%, #8e6c47 57.2% 62%, #2c2434 62.2% 78%, #151c2b 78.2%)",
    },
});
</script>

<template>
    <div class="d-nameplate" :style="{ '--d-plate-accent': accent, '--d-plate-bg': gradient }">
        <div class="d-nameplate-emblem">
            <slot name="emblem">
                <svg viewBox="0 0 60 60" aria-hidden="true">
                    <circle cx="30" cy="30" r="22" />
                    <circle cx="30" cy="30" r="17" />
                    <path d="M30 2v56M2 30h56M14 14l32 32M46 14L14 46M30 9l8 21-8 21-8-21Z" />
                </svg>
            </slot>
        </div>

        <div class="d-nameplate-info">
            <strong class="d-nameplate-title">{{ title }}</strong>
            <div v-if="subtitle || badge" class="d-nameplate-sub">
                <span v-if="subtitle">{{ subtitle }}</span>
                <span v-if="badge" class="d-nameplate-badge">{{ badge }}</span>
            </div>
        </div>

        <div v-if="metrics.length" class="d-nameplate-metrics d-tabular">
            <span v-for="(item, idx) in metrics" :key="idx">
                <i v-if="item.icon" aria-hidden="true">{{ item.icon }}</i>
                {{ item.value }}
            </span>
        </div>
    </div>
</template>

<style scoped>
.d-nameplate {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    display: flex;
    align-items: center;
    gap: 12px;
    width: clamp(248px, 34%, 540px);
    padding: 0 clamp(12px, 1.8vw, 26px);
    background: var(--d-plate-bg);
    border-left: 4px solid var(--d-plate-accent);
}

.d-nameplate::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    background:
        repeating-linear-gradient(128deg, transparent 0 18px, rgba(255, 255, 255, 0.06) 19px, transparent 20px 44px),
        linear-gradient(90deg, transparent 40%, rgba(16, 20, 28, 0.55) 100%);
}

.d-nameplate-emblem {
    flex: none;
    width: clamp(32px, 3.6vw, 48px);
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    border: 1px solid rgba(255, 255, 255, 0.55);
    background: rgba(24, 38, 52, 0.82);
    transform: rotate(45deg) scale(0.76);
}

.d-nameplate-emblem :deep(svg) {
    width: 108%;
    height: 108%;
    transform: rotate(-45deg);
    stroke: #f5efe3;
    stroke-width: 1.1;
    fill: none;
}

.d-nameplate-info {
    min-width: 0;
    flex: 1;
    text-shadow: 0 1px 4px rgba(10, 12, 16, 0.72);
}

.d-nameplate-title {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: clamp(16px, 1.55vw, 24px);
    font-weight: 500;
    letter-spacing: 0.05em;
    line-height: 1.15;
}

.d-nameplate-sub {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 2px;
    font-size: clamp(10px, 0.82vw, 12px);
    color: rgba(244, 239, 228, 0.88);
    white-space: nowrap;
}

.d-nameplate-badge {
    padding: 0 5px;
    border: 1px solid rgba(255, 255, 255, 0.36);
    background: rgba(16, 20, 26, 0.42);
    font-size: 10px;
}

.d-nameplate-metrics {
    display: grid;
    gap: 2px;
    text-align: right;
    font-size: clamp(10px, 0.82vw, 12px);
    color: #f6e7c4;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
}

.d-nameplate-metrics i {
    font-style: normal;
    margin-right: 3px;
    opacity: 0.88;
}

@media (max-width: 820px) {
    .d-nameplate-metrics {
        display: none;
    }
}

@media (max-width: 640px) {
    .d-nameplate {
        width: 100%;
        height: 48px;
    }
    .d-nameplate-metrics {
        display: grid;
    }
}
</style>
