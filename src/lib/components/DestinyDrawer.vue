<script setup>
import { onMounted, onUnmounted } from "vue";
import { useDestinyContext } from "../composables/useDestinyContext.js";
import DestinyButton from "./DestinyButton.vue";

const props = defineProps({
    open: { type: Boolean, default: false },
    side: { type: String, default: "left" }, // left | right
    eyebrow: { type: String, default: "" },
    title: { type: String, default: "" },
    width: { type: String, default: "min(340px, 86vw)" },
});

const emit = defineEmits(["close"]);
const ctx = useDestinyContext();

function handleClose() {
    ctx.playSound("page");
    emit("close");
}

function onKeydown(event) {
    if (props.open && event.key === "Escape") {
        event.stopPropagation();
        handleClose();
    }
}

onMounted(() => window.addEventListener("keydown", onKeydown));
onUnmounted(() => window.removeEventListener("keydown", onKeydown));
</script>

<template>
    <Transition :name="`d-drawer-${side}`">
        <div v-if="open" class="d-drawer-wrap" role="dialog" :aria-label="title || '侧边抽屉'">
            <button type="button" class="d-drawer-scrim" aria-label="关闭抽屉" @click="handleClose"></button>

            <aside class="d-drawer d-scroll" :class="`is-${side}`" :style="{ width }">
                <header class="d-drawer-head">
                    <span v-if="eyebrow" class="d-eyebrow">{{ eyebrow }}</span>
                    <h2 v-if="title" class="d-heading d-drawer-title">{{ title }}</h2>
                </header>

                <div class="d-drawer-body">
                    <slot />
                </div>

                <footer class="d-drawer-foot">
                    <slot name="footer">
                        <DestinyButton variant="invert" kbd="Esc" @click="handleClose">返回</DestinyButton>
                    </slot>
                </footer>
            </aside>
        </div>
    </Transition>
</template>

<style scoped>
.d-drawer-wrap {
    position: absolute;
    inset: 0;
    z-index: var(--d-z-drawer);
}

.d-drawer-scrim {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    background: rgba(10, 14, 19, 0.58);
    backdrop-filter: blur(2px);
}

.d-drawer {
    position: absolute;
    top: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    padding: clamp(20px, 3vw, 36px);
    background: linear-gradient(155deg, rgba(46, 51, 58, 0.96), rgba(22, 27, 34, 0.97));
    backdrop-filter: blur(14px);
    overflow-y: auto;
    box-shadow: 0 0 40px rgba(0, 0, 0, 0.55);
}

.d-drawer.is-left {
    left: 0;
    border-right: 1px solid var(--d-hairline-strong);
}

.d-drawer.is-right {
    right: 0;
    border-left: 1px solid var(--d-hairline-strong);
}

.d-drawer-title {
    margin-top: 6px;
    font-size: clamp(22px, 2.2vw, 32px);
}

.d-drawer-body {
    flex: 1;
    margin-top: 20px;
}

.d-drawer-foot {
    margin-top: 24px;
    padding-top: 14px;
    border-top: 1px solid var(--d-hairline);
}

.d-drawer-left-enter-active,
.d-drawer-left-leave-active,
.d-drawer-right-enter-active,
.d-drawer-right-leave-active {
    transition: opacity 200ms ease;
}

.d-drawer-left-enter-active .d-drawer,
.d-drawer-left-leave-active .d-drawer,
.d-drawer-right-enter-active .d-drawer,
.d-drawer-right-leave-active .d-drawer {
    transition: transform 230ms var(--d-ease);
}

.d-drawer-left-enter-from,
.d-drawer-left-leave-to,
.d-drawer-right-enter-from,
.d-drawer-right-leave-to {
    opacity: 0;
}

.d-drawer-left-enter-from .d-drawer,
.d-drawer-left-leave-to .d-drawer {
    transform: translateX(-28px);
}

.d-drawer-right-enter-from .d-drawer,
.d-drawer-right-leave-to .d-drawer {
    transform: translateX(28px);
}
</style>
