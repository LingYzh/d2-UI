<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, useId, watch } from "vue";

const props = defineProps({
    modelValue: { type: String, default: "#352f27" },
    ariaLabel: { type: String, default: "颜色" },
    compact: Boolean,
});

const emit = defineEmits(["update:modelValue", "input", "end"]);

const swatches = [
    { hex: "#f3eee3", name: "宣纸白" },
    { hex: "#352f27", name: "焦茶墨" },
    { hex: "#62594d", name: "陶釉褐" },
    { hex: "#e8c98a", name: "土命金" },
    { hex: "#bd4f63", name: "山茶绯" },
    { hex: "#528299", name: "冰影青" },
    { hex: "#7d6099", name: "虚空紫" },
    { hex: "#16191d", name: "深空黑" },
];

const id = useId();
const root = ref(null);
const trigger = ref(null);
const panel = ref(null);
const svBoard = ref(null);
const hueBar = ref(null);

const opened = ref(false);
const position = ref({});
const hue = ref(34);
const sat = ref(27);
const val = ref(21);
const hexDraft = ref("#352F27");

let suppressFocusOut = false;
let dragging = null;

function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
}

function normalizeHex(raw) {
    if (typeof raw !== "string") return null;
    const cleaned = raw.trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
        return (
            "#" +
            cleaned
                .split("")
                .map((c) => c + c)
                .join("")
                .toLowerCase()
        );
    }
    if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
        return "#" + cleaned.toLowerCase();
    }
    return null;
}

function hexToRgb(hex) {
    const clean = (normalizeHex(hex) || "#352f27").slice(1);
    return {
        r: parseInt(clean.slice(0, 2), 16),
        g: parseInt(clean.slice(2, 4), 16),
        b: parseInt(clean.slice(4, 6), 16),
    };
}

function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("");
}

function rgbToHsv(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
        if (max === rn) h = ((gn - bn) / d) % 6;
        else if (max === gn) h = (bn - rn) / d + 2;
        else h = (rn - gn) / d + 4;
        h *= 60;
        if (h < 0) h += 360;
    }
    const s = max === 0 ? 0 : (d / max) * 100;
    const v = max * 100;
    return { h, s, v };
}

function hsvToRgb(h, s, v) {
    const sn = s / 100;
    const vn = v / 100;
    const c = vn * sn;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = vn - c;
    let r = 0;
    let g = 0;
    let b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return {
        r: Math.round((r + m) * 255),
        g: Math.round((g + m) * 255),
        b: Math.round((b + m) * 255),
    };
}

function syncFromProp(hex) {
    const valid = normalizeHex(hex);
    if (!valid) return;
    hexDraft.value = valid.toUpperCase();
    const { r, g, b } = hexToRgb(valid);
    const hsv = rgbToHsv(r, g, b);
    // 饱和度或明度归零时保留用户当前的色相，避免拖到黑白边时色相条跳回红色
    if (hsv.s > 0.5 && hsv.v > 0.5) hue.value = hsv.h;
    sat.value = hsv.s;
    val.value = hsv.v;
}

watch(
    () => props.modelValue,
    (next) => {
        if (!dragging && normalizeHex(hexDraft.value) !== next) syncFromProp(next);
    },
    { immediate: true },
);

const rgb = computed(() => hsvToRgb(hue.value, sat.value, val.value));
const currentHex = computed(() => rgbToHex(rgb.value.r, rgb.value.g, rgb.value.b));
const hueColor = computed(() => {
    const pure = hsvToRgb(hue.value, 100, 100);
    return `rgb(${pure.r}, ${pure.g}, ${pure.b})`;
});

function emitColor(hex, source) {
    hexDraft.value = hex.toUpperCase();
    emit("update:modelValue", hex);
    emit("input", hex, source || root.value);
}

function commitHsv() {
    const { r, g, b } = hsvToRgb(hue.value, sat.value, val.value);
    emitColor(rgbToHex(r, g, b), panel.value || root.value);
}

function locate() {
    if (!opened.value || !root.value) return;
    const box = root.value.getBoundingClientRect();
    const width = Math.min(innerWidth - 16, 236);
    const estHeight = 258;
    const below = innerHeight - box.bottom - 10;
    const above = box.top - 10;
    const flip = below < estHeight && above > below;
    const left = clamp(box.right - width, 8, innerWidth - width - 8);
    position.value = {
        left: `${Math.round(left)}px`,
        width: `${Math.round(width)}px`,
        top: flip ? "auto" : `${Math.round(box.bottom + 6)}px`,
        bottom: flip ? `${Math.round(innerHeight - box.top + 6)}px` : "auto",
    };
}

async function open() {
    syncFromProp(props.modelValue);
    opened.value = true;
    locate();
    await nextTick();
    panel.value?.focus({ preventScroll: true });
}

function close(focusTrigger = false) {
    if (!opened.value) return;
    opened.value = false;
    dragging = null;
    emit("end");
    if (focusTrigger) trigger.value?.focus({ preventScroll: true });
}

function onTriggerPointerDown() {
    if (!opened.value) return;
    suppressFocusOut = true;
    queueMicrotask(() => {
        suppressFocusOut = false;
    });
}

function toggle() {
    if (opened.value) close(true);
    else open();
}

function onPanelFocusOut(e) {
    if (suppressFocusOut || dragging) return;
    if (panel.value?.contains(e.relatedTarget) || root.value?.contains(e.relatedTarget)) return;
    close();
}

function onPanelKeydown(e) {
    if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close(true);
    }
}

function updateSv(e) {
    const rect = svBoard.value?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    sat.value = clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100);
    val.value = clamp((1 - (e.clientY - rect.top) / rect.height) * 100, 0, 100);
    commitHsv();
}

function updateHue(e) {
    const rect = hueBar.value?.getBoundingClientRect();
    if (!rect || !rect.width) return;
    hue.value = clamp(((e.clientX - rect.left) / rect.width) * 360, 0, 359.9);
    commitHsv();
}

function startSv(e) {
    if (e.button !== 0) return;
    dragging = "sv";
    svBoard.value?.setPointerCapture(e.pointerId);
    updateSv(e);
}

function startHue(e) {
    if (e.button !== 0) return;
    dragging = "hue";
    hueBar.value?.setPointerCapture(e.pointerId);
    updateHue(e);
}

function onBoardMove(e) {
    if (dragging === "sv") updateSv(e);
    else if (dragging === "hue") updateHue(e);
}

function stopDrag(e) {
    if (!dragging) return;
    const target = dragging === "sv" ? svBoard.value : hueBar.value;
    if (target?.hasPointerCapture?.(e.pointerId)) target.releasePointerCapture(e.pointerId);
    dragging = null;
    emit("end");
}

function pickSwatch(hex) {
    syncFromProp(hex);
    emitColor(hex, null);
    emit("end");
}

function onHexInput(e) {
    const raw = e.target.value;
    hexDraft.value = raw;
    const valid = normalizeHex(raw);
    if (valid) {
        const { r, g, b } = hexToRgb(valid);
        const hsv = rgbToHsv(r, g, b);
        if (hsv.s > 0.5 && hsv.v > 0.5) hue.value = hsv.h;
        sat.value = hsv.s;
        val.value = hsv.v;
        emit("update:modelValue", valid);
        emit("input", valid, e.target);
    }
}

function onHexBlur() {
    hexDraft.value = currentHex.value.toUpperCase();
    emit("end");
}

function onOutsidePointerDown(e) {
    if (!opened.value) return;
    if (root.value?.contains(e.target) || panel.value?.contains(e.target)) return;
    close();
}

onMounted(() => {
    document.addEventListener("pointerdown", onOutsidePointerDown, true);
    window.addEventListener("resize", locate);
    document.addEventListener("scroll", locate, true);
});

onUnmounted(() => {
    document.removeEventListener("pointerdown", onOutsidePointerDown, true);
    window.removeEventListener("resize", locate);
    document.removeEventListener("scroll", locate, true);
});
</script>

<template>
    <span ref="root" class="color-field form-color" :class="{ compact, expanded: opened }">
        <button
            ref="trigger"
            type="button"
            class="color-swatch-btn"
            aria-label="打开调色盘"
            :aria-expanded="opened"
            :aria-controls="opened ? id + '-palette' : undefined"
            @pointerdown="onTriggerPointerDown"
            @click="toggle"
        >
            <i :style="{ backgroundColor: currentHex }"></i>
        </button>
        <input
            type="text"
            class="color-hex-input"
            :aria-label="ariaLabel"
            :value="hexDraft"
            maxlength="7"
            spellcheck="false"
            @input="onHexInput"
            @blur="onHexBlur"
            @keydown.enter="onHexBlur"
        />
        <Teleport v-if="opened || trigger" :to="trigger?.closest('.fn-ui') || 'body'">
            <Transition name="menu">
                <div
                    v-if="opened"
                    ref="panel"
                    :id="id + '-palette'"
                    class="color-popover"
                    role="dialog"
                    aria-label="调色盘"
                    tabindex="-1"
                    :style="position"
                    @keydown="onPanelKeydown"
                    @focusout="onPanelFocusOut"
                >
                    <div
                        ref="svBoard"
                        class="color-sv"
                        :style="{ '--hue': hueColor }"
                        @pointerdown="startSv"
                        @pointermove="onBoardMove"
                        @pointerup="stopDrag"
                        @pointercancel="stopDrag"
                    >
                        <span
                            class="color-reticle"
                            :style="{ left: sat + '%', top: 100 - val + '%' }"
                            aria-hidden="true"
                        ></span>
                    </div>

                    <div
                        ref="hueBar"
                        class="color-hue"
                        @pointerdown="startHue"
                        @pointermove="onBoardMove"
                        @pointerup="stopDrag"
                        @pointercancel="stopDrag"
                    >
                        <span
                            class="color-hue-thumb"
                            :style="{ left: (hue / 360) * 100 + '%' }"
                            aria-hidden="true"
                        ></span>
                    </div>

                    <div class="color-readout">
                        <span class="color-chip" :style="{ backgroundColor: currentHex }"></span>
                        <input
                            type="text"
                            class="color-pop-hex"
                            aria-label="十六进制色值"
                            :value="hexDraft"
                            maxlength="7"
                            spellcheck="false"
                            @input="onHexInput"
                            @blur="onHexBlur"
                            @keydown.enter="onHexBlur"
                        />
                        <span class="color-rgb">{{ rgb.r }}, {{ rgb.g }}, {{ rgb.b }}</span>
                    </div>

                    <div class="color-swatches" role="group" aria-label="预设色板">
                        <button
                            v-for="item in swatches"
                            :key="item.hex"
                            type="button"
                            class="swatch-tile"
                            :title="item.name + ' ' + item.hex.toUpperCase()"
                            :aria-label="item.name"
                            :aria-pressed="currentHex === item.hex"
                            :style="{ backgroundColor: item.hex }"
                            @click="pickSwatch(item.hex)"
                        ></button>
                    </div>
                </div>
            </Transition>
        </Teleport>
    </span>
</template>
