<script setup>
import { ref, nextTick, watch, onMounted, onUnmounted } from "vue";
const props = defineProps({ modelValue: String, options: { type: Array, required: true }, label: String });
const emit = defineEmits(["update:modelValue"]);
const tabBar = ref(null);
const tabButtons = ref([]);
const indicatorStyle = ref({ transform: "translateX(0px)", width: "28px", opacity: 0 });

function updateIndicator() {
    const idx = props.options.indexOf(props.modelValue);
    const btn = tabButtons.value[idx];
    if (!btn) {
        indicatorStyle.value = { opacity: 0 };
        return;
    }
    indicatorStyle.value = {
        transform: `translateX(${btn.offsetLeft}px)`,
        width: `${btn.offsetWidth}px`,
        opacity: 1,
    };
}

let resizeObserver;
watch(
    () => [props.modelValue, ...props.options],
    () => nextTick(updateIndicator),
);

onMounted(() => {
    nextTick(updateIndicator);
    if (tabBar.value) {
        resizeObserver = new ResizeObserver(updateIndicator);
        resizeObserver.observe(tabBar.value);
    }
});

onUnmounted(() => {
    resizeObserver?.disconnect();
});
</script>
<template>
    <div ref="tabBar" class="panel-tabs" role="group" :aria-label="label">
        <button
            v-for="(tab, index) in options"
            :key="tab"
            :ref="(el) => (tabButtons[index] = el)"
            :aria-pressed="modelValue === tab"
            type="button"
            @click="emit('update:modelValue', tab)"
        >
            {{ tab }}
        </button>
        <span class="tab-indicator" :style="indicatorStyle" aria-hidden="true"></span>
    </div>
</template>
