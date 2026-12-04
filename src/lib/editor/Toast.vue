<script setup>
defineProps({ message: String });
</script>
<template>
    <Transition name="toast"
        ><output v-if="message" class="toast" role="status">{{ message }}</output></Transition
    >
</template>
