<script setup>
const model = defineModel({ type: String, default: "" });
</script>

<template>
    <input v-model="model" type="text" class="fn-text-input" />
</template>
