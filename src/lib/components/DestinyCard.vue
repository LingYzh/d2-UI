<script setup>
defineProps({
    title: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    badge: { type: String, default: "" },
    rarity: {
        type: String,
        default: "neutral", // neutral | legendary | exotic | artifact | solar
    },
    closable: { type: Boolean, default: false },
    padded: { type: Boolean, default: true },
});

const emit = defineEmits(["close"]);
</script>

<template>
    <article class="d-card" :class="`d-card--${rarity}`">
        <header v-if="title || subtitle || $slots.header" class="d-card-head">
            <slot name="header">
                <div class="d-card-title-row">
                    <strong class="d-card-title">{{ title }}</strong>
                    <span v-if="badge" class="d-card-badge">{{ badge }}</span>
                </div>
                <div v-if="subtitle" class="d-card-sub">{{ subtitle }}</div>
            </slot>

            <button
                v-if="closable"
                type="button"
                class="d-card-close"
                aria-label="关闭"
                @click="emit('close')"
            >
                ×
            </button>
        </header>

        <div class="d-card-body" :class="{ 'is-padded': padded }">
            <slot />
        </div>

        <footer v-if="$slots.footer" class="d-card-footer">
            <slot name="footer" />
        </footer>
    </article>
</template>

<style scoped>
.d-card {
    position: relative;
    display: flex;
    flex-direction: column;
    background: var(--d-bg-panel);
    border: 1px solid var(--d-hairline);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.52);
    backdrop-filter: blur(12px);
    color: var(--d-text);
    overflow: hidden;
}

.d-card-head {
    position: relative;
    padding: 12px 15px 10px;
    border-bottom: 3px solid var(--d-card-bar, var(--d-rarity-neutral-bar));
    background:
        linear-gradient(108deg, rgba(255, 255, 255, 0.08), transparent 55%),
        repeating-linear-gradient(128deg, transparent 0 16px, rgba(255, 255, 255, 0.045) 17px, transparent 18px 42px),
        var(--d-card-bg, var(--d-rarity-neutral-bg));
}

.d-card--neutral {
    --d-card-bg: var(--d-rarity-neutral-bg);
    --d-card-bar: var(--d-rarity-neutral-bar);
}

.d-card--legendary {
    --d-card-bg: var(--d-rarity-legendary-bg);
    --d-card-bar: var(--d-rarity-legendary-bar);
}

.d-card--exotic {
    --d-card-bg: var(--d-rarity-exotic-bg);
    --d-card-bar: var(--d-rarity-exotic-bar);
}

.d-card--artifact {
    --d-card-bg: var(--d-rarity-artifact-bg);
    --d-card-bar: var(--d-rarity-artifact-bar);
}

.d-card--solar {
    --d-card-bg: var(--d-rarity-solar-bg);
    --d-card-bar: var(--d-rarity-solar-bar);
}

.d-card-title-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 10px;
    padding-right: 22px;
}

.d-card-title {
    font-size: 19px;
    font-weight: 500;
    line-height: 1.2;
    letter-spacing: 0.04em;
}

.d-card-badge {
    flex: none;
    font-size: 10px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: rgba(246, 244, 236, 0.85);
}

.d-card-sub {
    margin-top: 4px;
    font-size: 11px;
    letter-spacing: 0.06em;
    color: rgba(240, 238, 232, 0.84);
}

.d-card-close {
    position: absolute;
    top: 6px;
    right: 6px;
    width: 26px;
    height: 26px;
    display: grid;
    place-items: center;
    font-size: 20px;
    line-height: 1;
    color: rgba(255, 255, 255, 0.84);
    transition:
        background-color var(--d-dur-fast) ease,
        color var(--d-dur-fast) ease;
}

.d-card-close:hover {
    background: var(--d-bg-invert);
    color: var(--d-text-invert);
}

.d-card-body.is-padded {
    padding: 12px 15px;
}

.d-card-footer {
    padding: 8px 15px;
    background: var(--d-bg-footer-bar);
    border-top: 1px solid var(--d-hairline);
    font-size: 11px;
    color: var(--d-text-muted);
}
</style>
