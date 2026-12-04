<script setup>
defineProps({ modelValue: { default: undefined }, label: String, options: { type: Array, required: true } });
const emit = defineEmits(["update:modelValue"]);
</script>
<template>
    <div class="segments" role="group" :aria-label="label">
        <button
            v-for="option in options"
            :key="option.value ?? option.label"
            type="button"
            :disabled="option.disabled"
            :aria-pressed="modelValue === option.value"
            @click="emit('update:modelValue', option.value)"
        >
            {{ option.label }}
        </button>
    </div>
</template>
