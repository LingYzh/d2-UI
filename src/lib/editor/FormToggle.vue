<script setup>
defineProps({ label: String, modelValue: Boolean });
defineEmits(["update:modelValue"]);
</script>
<template>
    <button
        class="form-toggle"
        type="button"
        role="switch"
        :aria-checked="modelValue"
        @click="$emit('update:modelValue', !modelValue)"
    >
        <span>{{ label }}</span><i aria-hidden="true"><b></b></i>
    </button>
</template>
