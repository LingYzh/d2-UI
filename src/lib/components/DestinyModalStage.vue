<script setup>
import { onMounted, onUnmounted } from "vue";
import { useDestinyContext } from "../composables/useDestinyContext.js";
import DestinyButton from "./DestinyButton.vue";

const props = defineProps({
    open: { type: Boolean, default: false },
    eyebrow: { type: String, default: "" },
    title: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    tone: { type: String, default: "equipment" }, // equipment | solar | neutral
    sidebarOpen: { type: Boolean, default: false },
    sidebarTitle: { type: String, default: "" },
    sidebarEyebrow: { type: String, default: "" },
});

const emit = defineEmits(["close", "close-sidebar"]);
const ctx = useDestinyContext();

function handleClose() {
    ctx.playSound("page");
    emit("close");
}

function onKeydown(event) {
    if (!props.open) {
        return;
    }
    if (event.key === "Escape") {
        event.stopPropagation();
        if (props.sidebarOpen) {
            emit("close-sidebar");
        } else {
            handleClose();
        }
    }
}

onMounted(() => window.addEventListener("keydown", onKeydown));
onUnmounted(() => window.removeEventListener("keydown", onKeydown));
</script>

<template>
    <Transition name="d-modal-fade">
        <section
            v-if="open"
            class="d-modal-stage d-scroll"
            :class="`d-modal-stage--${tone}`"
            role="dialog"
            :aria-label="title || '详情检视'"
        >
            <div class="d-modal-atmo" aria-hidden="true"></div>
            <div v-if="tone === 'solar'" class="d-modal-sparks" aria-hidden="true"></div>

            <div class="d-modal-inner">
                <header class="d-modal-header">
                    <div>
                        <span v-if="eyebrow" class="d-eyebrow">{{ eyebrow }}</span>
                        <h1 class="d-heading d-modal-title">
                            {{ title }}
                            <slot name="title-extra" />
                        </h1>
                        <p v-if="subtitle" class="d-modal-sub">{{ subtitle }}</p>
                    </div>

                    <div class="d-modal-actions">
                        <slot name="header-actions" />
                        <DestinyButton variant="invert" kbd="Esc" @click="handleClose">返回</DestinyButton>
                    </div>
                </header>

                <div class="d-modal-content">
                    <slot />
                </div>
            </div>

            <!-- 左侧滑出半透明毛玻璃阅读面板（如异域传记 / 文档详述） -->
            <Transition name="d-modal-side">
                <div v-if="sidebarOpen" class="d-modal-sidebar-wrap">
                    <button
                        type="button"
                        class="d-modal-sidebar-scrim"
                        aria-label="关闭侧栏"
                        @click="emit('close-sidebar')"
                    ></button>
                    <article class="d-modal-sidebar d-scroll">
                        <button
                            type="button"
                            class="d-modal-sidebar-close"
                            aria-label="关闭"
                            @click="emit('close-sidebar')"
                        >
                            ×
                        </button>
                        <span v-if="sidebarEyebrow" class="d-eyebrow">{{ sidebarEyebrow }}</span>
                        <h2 v-if="sidebarTitle" class="d-heading d-modal-sidebar-title">{{ sidebarTitle }}</h2>
                        <div class="d-modal-sidebar-rule"></div>
                        <slot name="sidebar" />
                    </article>
                </div>
            </Transition>
        </section>
    </Transition>
</template>

<style scoped>
.d-modal-stage {
    position: absolute;
    inset: 0;
    z-index: var(--d-z-modal);
    overflow-y: auto;
    color: var(--d-text);
    background: #171e26;
}

.d-modal-atmo {
    position: fixed;
    inset: 0;
    pointer-events: none;
    background:
        radial-gradient(ellipse at 28% 44%, color-mix(in srgb, var(--d-tint) 42%, #3a4f61), transparent 56%),
        radial-gradient(ellipse at 78% 12%, rgba(132, 162, 184, 0.14), transparent 48%),
        linear-gradient(118deg, #242f3a, #171d24 68%, #11161c);
}

.d-modal-stage--solar .d-modal-atmo {
    background:
        radial-gradient(ellipse at 26% 52%, rgba(188, 86, 36, 0.56), rgba(92, 42, 28, 0.42) 34%, transparent 62%),
        linear-gradient(118deg, #2d201c, #1a191d 68%, #13151a);
}

.d-modal-sparks {
    position: fixed;
    inset: 0;
    pointer-events: none;
    opacity: 0.38;
    background-image:
        radial-gradient(#ffb866 1px, transparent 1.6px),
        radial-gradient(#ff9640 1px, transparent 1.6px);
    background-size:
        94px 86px,
        138px 132px;
    background-position:
        16px 12px,
        66px 52px;
    animation: d-sparks-drift 22s linear infinite;
}

@keyframes d-sparks-drift {
    to {
        background-position:
            110px -74px,
            204px -80px;
    }
}

.d-modal-inner {
    position: relative;
    z-index: 2;
    width: min(1360px, 100%);
    min-height: 100%;
    margin: 0 auto;
    padding: clamp(20px, 3.8vh, 42px) clamp(18px, 4.8vw, 68px) 32px;
}

.d-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--d-hairline);
}

.d-modal-title {
    margin-top: 6px;
    font-size: clamp(26px, 2.8vw, 42px);
}

.d-modal-sub {
    margin: 6px 0 0;
    font-size: 12px;
    letter-spacing: 0.14em;
    color: var(--d-text-muted);
}

.d-modal-actions {
    display: flex;
    align-items: center;
    gap: 10px;
}

.d-modal-content {
    padding-top: 22px;
}

/* 左侧滑出毛玻璃传记/文档阅读层 */
.d-modal-sidebar-wrap {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    justify-content: flex-start;
}

.d-modal-sidebar-scrim {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, rgba(10, 14, 20, 0.78), rgba(10, 14, 20, 0.32));
}

.d-modal-sidebar {
    position: relative;
    z-index: 2;
    width: min(540px, 92vw);
    height: 100%;
    overflow-y: auto;
    padding: clamp(26px, 4vw, 54px);
    background: rgba(20, 25, 33, 0.94);
    border-right: 1px solid var(--d-hairline-strong);
    backdrop-filter: blur(16px);
    color: #e6e3d8;
    line-height: 1.9;
}

.d-modal-sidebar-close {
    position: absolute;
    top: 14px;
    right: 16px;
    width: 32px;
    height: 32px;
    font-size: 24px;
    color: var(--d-text);
}

.d-modal-sidebar-close:hover {
    background: var(--d-bg-invert);
    color: var(--d-text-invert);
}

.d-modal-sidebar-title {
    margin-top: 8px;
    font-size: 28px;
}

.d-modal-sidebar-rule {
    height: 1px;
    margin: 18px 0;
    background: var(--d-hairline);
}

.d-modal-fade-enter-active,
.d-modal-fade-leave-active {
    transition:
        opacity 220ms ease,
        transform 240ms var(--d-ease);
}

.d-modal-fade-enter-from,
.d-modal-fade-leave-to {
    opacity: 0;
    transform: translateY(8px);
}

.d-modal-side-enter-active,
.d-modal-side-leave-active {
    transition: opacity 200ms ease;
}

.d-modal-side-enter-active .d-modal-sidebar,
.d-modal-side-leave-active .d-modal-sidebar {
    transition: transform 240ms var(--d-ease);
}

.d-modal-side-enter-from,
.d-modal-side-leave-to {
    opacity: 0;
}

.d-modal-side-enter-from .d-modal-sidebar,
.d-modal-side-leave-to .d-modal-sidebar {
    transform: translateX(-28px);
}
</style>
