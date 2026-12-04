<script setup>
import { computed, useId } from "vue";
import UiIcon from "./UiIcon.vue";
const props = defineProps({
    label: String,
    modelValue: Number,
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    stepSize: { type: Number, default: 5 },
    unit: { type: String, default: "%" },
});
const emit = defineEmits(["update:modelValue", "input", "commit", "end"]);
const id = useId();
const filled = computed(() => {
    const span = props.max - props.min || 1;
    return `${((props.modelValue - props.min) / span) * 100}%`;
});
function onInput(e) {
    emit("update:modelValue", e.target.valueAsNumber);
    emit("input", e.target.valueAsNumber, e.target);
}
function step(n) {
    const value = Math.min(props.max, Math.max(props.min, props.modelValue + n));
    emit("update:modelValue", value);
    emit("commit", value);
}
</script>
<template>
    <div class="form-range">
        <div class="range-head">
            <label :for="id">{{ label }}</label><output :for="id">{{ modelValue }}{{ unit }}</output>
        </div>
        <div class="range-controls">
            <button type="button" aria-label="减少" @click="step(-stepSize)">
                <UiIcon name="minus" :size="12" :stroke-width="1.8" />
            </button>
            <input
                :id="id"
                type="range"
                :min="min"
                :max="max"
                step="1"
                :value="modelValue"
                :style="{ '--filled': filled }"
                @input="onInput"
                @change="emit('end')"
            />
            <button type="button" aria-label="增加" @click="step(stepSize)">
                <UiIcon name="plus" :size="12" :stroke-width="1.8" />
            </button>
        </div>
    </div>
</template>
