<script setup>
import { computed, ref, watch } from "vue";
import { useDestinyAudio } from "../composables/useDestinyAudio.js";
import { useDestinyCursor } from "../composables/useDestinyCursor.js";
import { useDestinyParallax } from "../composables/useDestinyParallax.js";
import { provideDestinyContext } from "../composables/useDestinyContext.js";
import DestinyCursor from "./DestinyCursor.vue";
import DestinyArrival from "./DestinyArrival.vue";
import DestinyToast from "./DestinyToast.vue";
import DestinyButton from "./DestinyButton.vue";

const props = defineProps({
    theme: { type: String, default: "twilight" }, // twilight | solar | stasis | strand
    mistColor: { type: String, default: "" },
    tintColor: { type: String, default: "" },
    initialCursor: { type: String, default: "pc" }, // pc | ring | native
    initialMuted: { type: Boolean, default: false },
    showArrival: { type: Boolean, default: true },
    showOrbit: { type: Boolean, default: true },
    showFooter: { type: Boolean, default: true },
    footerLabel: { type: String, default: "DESTINY UI" },
    parallaxPaused: { type: Boolean, default: false },
});

const emit = defineEmits(["cursor-change", "mute-change"]);

const stageRef = ref(null);
const toastMessage = ref("");
const toastTone = ref("neutral");
let toastTimer = null;

const audio = useDestinyAudio(props.initialMuted);

const { mode: cursorMode, cursor, setMode, cycleMode } = useDestinyCursor({
    initialMode: props.initialCursor,
    onHoverInteractive() {
        audio.play("hover");
    },
});

const pausedRef = computed(() => props.parallaxPaused);
useDestinyParallax(stageRef, { pausedRef });

function notify(message, tone = "neutral", duration = 2000) {
    toastMessage.value = message;
    toastTone.value = tone;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastMessage.value = "";
    }, duration);
}

watch(cursorMode, (val) => emit("cursor-change", val));
watch(audio.muted, (val) => emit("mute-change", val));

const context = provideDestinyContext({
    cursorMode,
    setCursorMode: setMode,
    cycleCursorMode() {
        const next = cycleMode();
        audio.play("select");
        return next;
    },
    muted: audio.muted,
    toggleMute: audio.toggleMute,
    playSound: audio.play,
    startChargeSound: audio.startCharge,
    stopChargeSound: audio.stopCharge,
    notify,
});

const customStyle = computed(() => {
    const s = {};
    if (props.mistColor) {
        s["--d-mist"] = props.mistColor;
    }
    if (props.tintColor) {
        s["--d-tint"] = props.tintColor;
    }
    return s;
});

const cursorLabel = computed(() => {
    if (cursorMode.value === "ring") {
        return "◎ 手柄光标";
    }
    if (cursorMode.value === "native") {
        return "↖ 系统指针";
    }
    return "◢ PC 指针";
});

defineExpose({
    context,
    notify,
});
</script>

<template>
    <div
        class="d-root d-shell d-theme"
        :class="[`d-theme--${theme}`, `d-cursor-${cursorMode}`]"
        :style="customStyle"
    >
        <slot name="header" />

        <main ref="stageRef" class="d-stage">
            <!-- 后景 2.5D 星轨与氛围雾层 -->
            <div v-if="showOrbit" class="d-orbit" aria-hidden="true">
                <div class="d-orbit-ring"></div>
                <div class="d-orbit-cross"></div>
            </div>

            <div class="d-stage-body">
                <slot />
            </div>

            <DestinyToast :message="toastMessage" :tone="toastTone" />
            <DestinyArrival v-if="showArrival" />
        </main>

        <footer v-if="showFooter" class="d-footer">
            <div class="d-footer-left">
                <span class="d-footer-mark" aria-hidden="true">◈</span>
                <span class="d-footer-label">{{ footerLabel }}</span>
                <slot name="footer-left" />
            </div>

            <div class="d-footer-right">
                <slot name="footer-right" />
                <DestinyButton
                    size="sm"
                    variant="invert"
                    :active="cursorMode === 'ring'"
                    sound=""
                    @click="context.cycleCursorMode()"
                >
                    {{ cursorLabel }}
                </DestinyButton>
                <DestinyButton
                    size="sm"
                    variant="invert"
                    :active="!audio.muted.value"
                    sound=""
                    @click="audio.toggleMute()"
                >
                    {{ audio.muted.value ? "♩ 已静音" : "♫ 音效开启" }}
                </DestinyButton>
            </div>
        </footer>

        <DestinyCursor
            v-if="cursorMode === 'ring'"
            :x="cursor.x"
            :y="cursor.y"
            :visible="cursor.visible"
            :over="cursor.over"
            :pressed="cursor.pressed"
        />
    </div>
</template>

<style scoped>
.d-shell {
    display: flex;
    flex-direction: column;
    min-height: 100svh;
    width: 100%;
    overflow: clip;
    background: var(--d-bg-canvas);
}

.d-stage {
    position: relative;
    isolation: isolate;
    flex: 1;
    min-height: 540px;
    overflow: hidden;
    background:
        radial-gradient(ellipse at 49% 28%, color-mix(in srgb, var(--d-mist) 62%, #5c636b), transparent 52%),
        radial-gradient(
            ellipse at 52% 72%,
            color-mix(in srgb, var(--d-tint) 46%, #343b42),
            #262c33 58%,
            #151a20 98%
        );
    transition: background 380ms ease;
}

.d-orbit {
    position: absolute;
    inset: -3%;
    z-index: 0;
    pointer-events: none;
    transform: translate3d(var(--d-orbit-x, 0px), var(--d-orbit-y, 0px), 0);
    will-change: transform;
}

.d-orbit-ring {
    position: absolute;
    left: 50%;
    top: 47%;
    width: min(74vw, 880px);
    aspect-ratio: 1;
    border-radius: 50%;
    border: 1px solid rgba(220, 226, 224, 0.14);
    background:
        repeating-radial-gradient(
            circle,
            transparent 0 22%,
            rgba(225, 229, 218, 0.08) 22.15% 22.3%,
            transparent 22.45% 34%
        ),
        linear-gradient(64deg, transparent 49.93%, rgba(228, 231, 222, 0.15) 50%, transparent 50.07%);
    animation: d-orbit-spin 220s linear infinite;
}

.d-orbit-cross {
    position: absolute;
    left: 50%;
    top: 47%;
    width: min(92vw, 1140px);
    aspect-ratio: 1;
    transform: translate(-50%, -50%) rotate(16deg);
    border-radius: 50%;
    border: 1px dashed rgba(210, 218, 222, 0.08);
}

@keyframes d-orbit-spin {
    from {
        transform: translate(-50%, -50%) rotate(-20deg);
    }
    to {
        transform: translate(-50%, -50%) rotate(340deg);
    }
}

.d-stage-body {
    position: relative;
    z-index: var(--d-z-stage);
    width: 100%;
    height: 100%;
    min-height: inherit;
}

.d-footer {
    position: relative;
    z-index: var(--d-z-banner);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: var(--d-footer-h);
    padding: 4px clamp(12px, 2.5%, 32px);
    background: var(--d-bg-footer-bar);
    border-top: 1px solid var(--d-hairline);
    font-size: 12px;
    color: var(--d-text-muted);
}

.d-footer-left,
.d-footer-right {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
}

.d-footer-mark {
    color: var(--d-accent);
}

.d-footer-label {
    letter-spacing: 0.12em;
    color: var(--d-text);
}
</style>
