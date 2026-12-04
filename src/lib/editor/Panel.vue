<script setup>
import OverlayScroll from "./OverlayScroll.vue";
defineProps({ title: String, contentClass: String });
</script>
<template>
    <aside class="panel">
        <slot name="header"
            ><header v-if="title" class="panel-heading">{{ title }}</header></slot
        >
        <OverlayScroll class="panel-scroll" :content-class="contentClass"><slot /></OverlayScroll>
        <footer v-if="$slots.footer" class="panel-foot"><slot name="footer" /></footer>
    </aside>
</template>
