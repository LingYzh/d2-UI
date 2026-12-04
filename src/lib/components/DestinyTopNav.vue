<script setup>
import { onMounted, onUnmounted } from "vue";
import { useDestinyContext } from "../composables/useDestinyContext.js";

const props = defineProps({
    tabs: {
        type: Array,
        default: () => [], // [{ key, label, icon? }]
    },
    modelValue: {
        type: [String, Number],
        default: "",
    },
    enableShortcuts: {
        type: Boolean,
        default: true,
    },
    shortcutDisabled: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(["update:modelValue", "change"]);
const ctx = useDestinyContext();

function selectTab(key) {
    if (key === props.modelValue) {
        return;
    }
    ctx.playSound("page");
    emit("update:modelValue", key);
    emit("change", key);
}

function stepTab(delta) {
    if (!props.tabs.length) {
        return;
    }
    const idx = props.tabs.findIndex((t) => t.key === props.modelValue);
    const nextIdx = ((idx < 0 ? 0 : idx) + delta + props.tabs.length) % props.tabs.length;
    selectTab(props.tabs[nextIdx].key);
}

function onKeydown(event) {
    if (!props.enableShortcuts || props.shortcutDisabled) {
        return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) {
        return;
    }
    const tag = event.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        return;
    }
    const key = event.key.toLowerCase();
    if (key === "a") {
        stepTab(-1);
    } else if (key === "d") {
        stepTab(1);
    }
}

onMounted(() => {
    window.addEventListener("keydown", onKeydown);
});

onUnmounted(() => {
    window.removeEventListener("keydown", onKeydown);
});
</script>

<template>
    <header class="d-banner">
        <slot name="left" />

        <nav class="d-nav" aria-label="主导航">
            <button
                v-if="tabs.length > 1"
                type="button"
                class="d-nav-step"
                aria-label="上一页 (A)"
                @click="stepTab(-1)"
            >
                A
            </button>

            <div class="d-nav-tabs" role="tablist">
                <button
                    v-for="tab in tabs"
                    :key="tab.key"
                    type="button"
                    role="tab"
                    class="d-nav-tab"
                    :class="{ 'is-active': tab.key === modelValue }"
                    :aria-selected="tab.key === modelValue ? 'true' : 'false'"
                    :aria-current="tab.key === modelValue ? 'page' : undefined"
                    @click="selectTab(tab.key)"
                >
                    <span v-if="tab.icon" class="d-nav-icon" aria-hidden="true">{{ tab.icon }}</span>
                    <span>{{ tab.label }}</span>
                </button>
            </div>

            <button
                v-if="tabs.length > 1"
                type="button"
                class="d-nav-step"
                aria-label="下一页 (D)"
                @click="stepTab(1)"
            >
                D
            </button>
        </nav>
    </header>
</template>

<style scoped>
.d-banner {
    position: relative;
    z-index: var(--d-z-banner);
    display: flex;
    align-items: stretch;
    justify-content: space-between;
    gap: 2%;
    height: var(--d-banner-h);
    background: linear-gradient(110deg, rgba(35, 40, 46, 0.96), rgba(22, 26, 32, 0.96) 68%, rgba(15, 19, 24, 0.98));
    border-bottom: 1px solid var(--d-hairline);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.28);
}

.d-nav {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-right: clamp(12px, 2.2%, 34px);
}

.d-nav-tabs {
    display: flex;
    align-items: stretch;
    height: 100%;
}

/* 校准 9.7.0.7 实机导航：底边白色高亮横条 + 克制柔光悬停（不再刺眼反色白块） */
.d-nav-tab {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 0 clamp(10px, 1.15vw, 20px);
    font-size: clamp(12px, 1.02vw, 15px);
    font-weight: 400;
    letter-spacing: 0.08em;
    color: var(--d-text-muted);
    white-space: nowrap;
    border-bottom: 3px solid transparent;
    transition:
        color var(--d-dur-fast) ease,
        background-color var(--d-dur-fast) ease,
        border-color var(--d-dur-mid) var(--d-ease);
}

.d-nav-tab:hover {
    color: #ffffff;
    background: linear-gradient(0deg, rgba(255, 255, 255, 0.11), rgba(255, 255, 255, 0.02) 72%);
    border-bottom-color: rgba(255, 255, 255, 0.42);
}

.d-nav-tab.is-active {
    color: #ffffff;
    border-bottom-color: #ffffff;
    background: linear-gradient(0deg, rgba(255, 255, 255, 0.14), transparent 72%);
}

.d-nav-icon {
    font-size: 0.92em;
    opacity: 0.85;
}

.d-nav-step {
    width: 21px;
    height: 20px;
    display: grid;
    place-items: center;
    border: 1px solid var(--d-hairline);
    background: rgba(20, 24, 30, 0.65);
    font-size: 10px;
    color: var(--d-text-muted);
    transition:
        background-color var(--d-dur-fast) ease,
        color var(--d-dur-fast) ease,
        border-color var(--d-dur-fast) ease;
}

.d-nav-step:hover {
    background: var(--d-bg-invert);
    color: var(--d-text-invert);
    border-color: var(--d-bg-invert);
}

@media (max-width: 640px) {
    .d-banner {
        height: auto;
        flex-direction: column;
        gap: 0;
    }
    .d-nav {
        height: 40px;
        justify-content: center;
        padding: 0 6px;
        gap: 4px;
    }
    .d-nav-tab {
        padding: 0 8px;
        font-size: 12px;
    }
}
</style>
