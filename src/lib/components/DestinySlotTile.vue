<script setup>
defineProps({
    shape: { type: String, default: "square" }, // square | diamond
    rarity: { type: String, default: "legendary" }, // neutral | legendary | exotic | artifact | solar
    masterwork: { type: Boolean, default: false },
    tier: { type: Number, default: 0 },
    watermark: { type: String, default: "" },
    elementGlyph: { type: String, default: "" },
    ammoGlyph: { type: String, default: "" },
    locked: { type: Boolean, default: false },
    selected: { type: Boolean, default: false },
    equipped: { type: Boolean, default: false },
    label: { type: String, default: "" },
    size: { type: String, default: "" },
});

const emit = defineEmits(["click", "contextmenu", "pointerenter", "pointerleave", "focus"]);
</script>

<template>
    <button
        type="button"
        class="d-tile"
        :class="[
            `d-tile--${shape}`,
            `d-tile--${rarity}`,
            {
                'is-masterwork': masterwork,
                'is-selected': selected,
                'is-equipped': equipped,
            },
        ]"
        :style="size ? { width: size, height: size } : undefined"
        :aria-label="label || undefined"
        :aria-pressed="selected ? 'true' : undefined"
        @click="emit('click', $event)"
        @contextmenu="emit('contextmenu', $event)"
        @pointerenter="emit('pointerenter', $event)"
        @pointerleave="emit('pointerleave', $event)"
        @focus="emit('focus', $event)"
    >
        <span class="d-tile-inner">
            <slot />

            <span v-if="watermark && shape === 'square'" class="d-tile-watermark" aria-hidden="true">
                {{ watermark }}
            </span>

            <span v-if="tier > 0 && shape === 'square'" class="d-tile-pips" aria-hidden="true">
                <i v-for="n in Math.min(5, tier)" :key="n"></i>
            </span>

            <span v-if="elementGlyph && shape === 'square'" class="d-tile-element" aria-hidden="true">
                {{ elementGlyph }}
            </span>

            <span v-if="ammoGlyph && shape === 'square'" class="d-tile-ammo" aria-hidden="true">
                {{ ammoGlyph }}
            </span>

            <span v-if="locked && shape === 'square'" class="d-tile-lock" aria-label="已锁定">◆</span>
        </span>
    </button>
</template>

<style scoped>
.d-tile {
    position: relative;
    isolation: isolate;
    display: block;
    width: var(--d-tile-size);
    height: var(--d-tile-size);
    padding: 0;
    border: 2px solid rgba(214, 214, 206, 0.54);
    outline: 1px solid rgba(218, 218, 212, 0.36);
    outline-offset: 1px;
    background: #4e4959;
    box-shadow: 0 3px 10px rgba(0, 0, 0, 0.38);
    transition:
        outline-offset 140ms var(--d-ease),
        outline-color 140ms ease,
        filter 140ms ease,
        transform 120ms var(--d-ease);
}

.d-tile:hover,
.d-tile:focus-visible,
.d-tile.is-selected {
    outline: 1.5px solid #ffffff;
    outline-offset: 4px;
    filter: brightness(1.12);
    z-index: 2;
}

.d-tile--neutral {
    background: #373d46;
}

.d-tile--legendary {
    background: linear-gradient(135deg, #6b5a7d, #483c54);
}

.d-tile--exotic {
    background: linear-gradient(135deg, #a68635, #5d4b21);
    border-color: rgba(236, 210, 128, 0.85);
}

.d-tile--artifact {
    background: radial-gradient(circle at 38% 34%, #6a8ea6, #243b52 74%);
    border-color: rgba(140, 192, 218, 0.72);
}

.d-tile--solar {
    background: radial-gradient(ellipse at 32% 78%, #f8c673, #cf6c34 38%, #773324 72%, #372324);
    border-color: #fde3b4;
    box-shadow:
        0 0 22px rgba(242, 145, 72, 0.44),
        inset 0 0 16px rgba(255, 204, 125, 0.45);
}

.d-tile--diamond {
    transform: rotate(45deg);
    outline: 1px solid rgba(251, 210, 171, 0.65);
    outline-offset: 4px;
}

.d-tile--diamond:hover,
.d-tile--diamond:focus-visible {
    outline-color: #ffffff;
    outline-offset: 6px;
}

.d-tile--diamond .d-tile-inner {
    transform: rotate(-45deg);
    overflow: visible;
}

.d-tile.is-masterwork {
    border-color: var(--d-masterwork);
    box-shadow:
        0 0 0 1px rgba(245, 219, 130, 0.55),
        0 0 12px rgba(218, 168, 70, 0.35);
}

.d-tile-inner {
    position: absolute;
    inset: 0;
    overflow: hidden;
    display: grid;
    place-items: center;
    pointer-events: none;
}

.d-tile.is-masterwork .d-tile-inner::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(116deg, transparent 34%, rgba(255, 240, 184, 0.28) 48%, transparent 60%);
    background-size: 360% 100%;
    animation: d-master-shine 6.5s linear infinite;
    box-shadow: inset 0 0 6px rgba(255, 232, 162, 0.62);
}

@keyframes d-master-shine {
    0%,
    68% {
        background-position: 100% 0;
    }
    96%,
    100% {
        background-position: 0 0;
    }
}

.d-tile.is-equipped::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 3px;
    background: #ffffff;
}

.d-tile-watermark {
    position: absolute;
    top: 0;
    left: 0;
    width: 34%;
    height: 34%;
    padding-left: 2px;
    background: rgba(18, 22, 28, 0.6);
    clip-path: polygon(0 0, 100% 0, 0 100%);
    font-size: clamp(8px, 0.65vw, 11px);
    line-height: 1.2;
    color: rgba(245, 242, 234, 0.9);
    text-align: left;
}

.d-tile-pips {
    position: absolute;
    left: 5px;
    top: 34%;
    display: grid;
    gap: 3px;
}

.d-tile-pips i {
    width: 3.5px;
    height: 3.5px;
    transform: rotate(45deg);
    background: #fff4c6;
    box-shadow: 0 0 3px rgba(255, 240, 180, 0.7);
}

.d-tile-element,
.d-tile-ammo,
.d-tile-lock {
    position: absolute;
    font-size: clamp(9px, 0.72vw, 12px);
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9);
}

.d-tile-element {
    left: 4px;
    bottom: 2px;
}

.d-tile-ammo {
    right: 4px;
    bottom: 2px;
    color: #f4f1e4;
}

.d-tile-lock {
    top: 2px;
    right: 4px;
    font-size: 9px;
    color: var(--d-accent);
}
</style>
