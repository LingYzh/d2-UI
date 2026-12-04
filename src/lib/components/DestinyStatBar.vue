<script setup>
import { computed } from "vue";

const props = defineProps({
    label: { type: String, required: true },
    value: { type: Number, required: true },
    max: { type: Number, default: 100 },
    compareValue: { type: Number, default: null },
    showDeltaText: { type: Boolean, default: true },
    accentColor: { type: String, default: "" },
});

const delta = computed(() => {
    if (props.compareValue === null || props.compareValue === undefined) {
        return 0;
    }
    return props.value - props.compareValue;
});

const clampPct = (n) => Math.max(0, Math.min(100, (n / props.max) * 100));

const baseWidth = computed(() => {
    const baseVal = delta.value > 0 ? props.value - delta.value : props.value;
    return clampPct(baseVal);
});

const diffStart = computed(() => {
    const startVal = Math.min(props.value, props.value - delta.value);
    return clampPct(startVal);
});

const diffWidth = computed(() => {
    const endVal = Math.max(props.value, props.value - delta.value);
    return Math.max(0, clampPct(endVal) - diffStart.value);
});
</script>

<template>
    <div class="d-stat-row">
        <span class="d-stat-label">{{ label }}</span>
        <span class="d-stat-track">
            <i
                class="d-stat-fill"
                :style="{ width: `${baseWidth}%`, backgroundColor: accentColor || undefined }"
            ></i>
            <b
                v-if="delta !== 0"
                class="d-stat-diff"
                :class="delta > 0 ? 'is-up' : 'is-down'"
                :style="{ left: `${diffStart}%`, width: `${diffWidth}%` }"
            ></b>
        </span>
        <strong class="d-stat-num d-tabular">
            {{ value }}
            <em v-if="showDeltaText && delta !== 0" :class="delta > 0 ? 'is-up' : 'is-down'">
                {{ delta > 0 ? `+${delta}` : delta }}
            </em>
        </strong>
    </div>
</template>

<style scoped>
.d-stat-row {
    display: grid;
    grid-template-columns: 74px 1fr minmax(36px, auto);
    align-items: center;
    gap: 10px;
    font-size: 12px;
}

.d-stat-label {
    color: var(--d-text-muted);
    white-space: nowrap;
}

.d-stat-track {
    position: relative;
    height: 5px;
    background: rgba(210, 222, 232, 0.16);
    overflow: hidden;
}

.d-stat-fill,
.d-stat-diff {
    position: absolute;
    top: 0;
    height: 100%;
    transition:
        width 220ms var(--d-ease),
        left 220ms var(--d-ease);
}

.d-stat-fill {
    left: 0;
    background: #ecece4;
}

.d-stat-diff.is-up {
    background: var(--d-up);
}

.d-stat-diff.is-down {
    background: var(--d-down);
}

.d-stat-num {
    text-align: right;
    font-weight: 500;
    color: var(--d-text);
    white-space: nowrap;
}

.d-stat-num em {
    margin-left: 4px;
    font-size: 11px;
    font-style: normal;
}

.d-stat-num em.is-up {
    color: var(--d-up);
}

.d-stat-num em.is-down {
    color: var(--d-down);
}
</style>
