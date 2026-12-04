<script setup>
import { computed, onUnmounted, ref, useId, watch } from "vue";
import { cursorShapes } from "./cursorModes.js";

const props = defineProps({
    kind: { type: String, default: "idle" },
    axis: { type: String, default: "x" },
    pressed: Boolean,
    size: { type: Number, default: 0 },
    echoX: { type: Number, default: 0 },
    echoY: { type: Number, default: 0 },
});

const mistId = `fn-cursor-mist-${useId()}`;
const reducedMotion =
    typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

const rippleTick = ref(0);
const morphing = ref(false);

let dotUid = 0;
let rafId = 0;
let animStart = 0;
const DURATION = 220;

function shapeOf(kind) {
    return cursorShapes[kind] || cursorShapes.idle;
}

function targetDotsOf(kind, axis) {
    const shape = shapeOf(kind);
    const rotateY = kind === "drag" && axis === "y";
    return shape.dots.map((pt) => {
        const x = rotateY ? -pt.y : pt.x;
        const y = rotateY ? pt.x : pt.y;
        return {
            angle: Math.atan2(y, x),
            dist: Math.hypot(x, y),
            r: pt.r,
            opacity: pt.o,
        };
    });
}

function shortAngleDelta(from, to) {
    let diff = (to - from) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
}

function easeOut(t) {
    return 1 - Math.pow(1 - t, 3.2);
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

// 枚举最优极角配对（N <= 4，最多 24 种，确保已有保留点沿最短圆弧绕心旋转且绝不交叉）
function matchDots(prevList, nextList) {
    const m = prevList.length;
    const n = nextList.length;
    const k = Math.min(m, n);
    if (k === 0) return { pairs: [], extraPrev: prevList, extraNext: nextList };

    const cost = (p, t) => Math.abs(shortAngleDelta(p.angle, t.angle)) * 10 + Math.abs(p.dist - t.dist) * 0.35;

    let bestCost = Infinity;
    let bestPairs = [];

    if (m <= n) {
        const used = new Array(n).fill(false);
        const cur = [];
        const dfs = (pi, acc) => {
            if (acc >= bestCost) return;
            if (pi === m) {
                bestCost = acc;
                bestPairs = cur.slice();
                return;
            }
            for (let ni = 0; ni < n; ni++) {
                if (used[ni]) continue;
                used[ni] = true;
                cur.push([pi, ni]);
                dfs(pi + 1, acc + cost(prevList[pi], nextList[ni]));
                cur.pop();
                used[ni] = false;
            }
        };
        dfs(0, 0);
    } else {
        const used = new Array(m).fill(false);
        const cur = [];
        const dfs = (ni, acc) => {
            if (acc >= bestCost) return;
            if (ni === n) {
                bestCost = acc;
                bestPairs = cur.slice();
                return;
            }
            for (let pi = 0; pi < m; pi++) {
                if (used[pi]) continue;
                used[pi] = true;
                cur.push([pi, ni]);
                dfs(ni + 1, acc + cost(prevList[pi], nextList[ni]));
                cur.pop();
                used[pi] = false;
            }
        };
        dfs(0, 0);
    }

    const usedPrev = new Set(bestPairs.map(([pi]) => pi));
    const usedNext = new Set(bestPairs.map(([, ni]) => ni));
    return {
        pairs: bestPairs.map(([pi, ni]) => [prevList[pi], nextList[ni]]),
        extraPrev: prevList.filter((_, i) => !usedPrev.has(i)),
        extraNext: nextList.filter((_, i) => !usedNext.has(i)),
    };
}

const initShape = shapeOf(props.kind);
const ringState = ref({
    radius: initShape.radius,
    mistOpacity: initShape.mistOpacity,
    coreRadius: initShape.coreRadius,
    coreOpacity: initShape.coreOpacity,
    echoRadius: initShape.echoOpacity > 0 ? initShape.echoRadius : initShape.radius,
    echoOpacity: initShape.echoOpacity,
});

const dotStates = ref(
    targetDotsOf(props.kind, props.axis).map((t) => ({
        id: ++dotUid,
        angle: t.angle,
        dist: t.dist,
        r: t.r,
        opacity: t.opacity,
        exiting: false,
    })),
);

let ringAnim = null;
let dotAnims = [];

function snapTo(kind, axis) {
    cancelAnimationFrame(rafId);
    rafId = 0;
    morphing.value = false;
    const s = shapeOf(kind);
    ringState.value = {
        radius: s.radius,
        mistOpacity: s.mistOpacity,
        coreRadius: s.coreRadius,
        coreOpacity: s.coreOpacity,
        echoRadius: s.echoOpacity > 0 ? s.echoRadius : s.radius,
        echoOpacity: s.echoOpacity,
    };
    dotStates.value = targetDotsOf(kind, axis).map((t) => ({
        id: ++dotUid,
        angle: t.angle,
        dist: t.dist,
        r: t.r,
        opacity: t.opacity,
        exiting: false,
    }));
}

function stepAnimation(now) {
    const raw = Math.min(1, (now - animStart) / DURATION);
    const t = easeOut(raw);

    if (ringAnim) {
        const ra = ringAnim;
        ringState.value = {
            radius: lerp(ra.fromRadius, ra.toRadius, t),
            mistOpacity: lerp(ra.fromMist, ra.toMist, t),
            coreRadius: lerp(ra.fromCoreR, ra.toCoreR, t),
            coreOpacity: lerp(ra.fromCoreO, ra.toCoreO, t),
            echoRadius: lerp(ra.fromEchoR, ra.toEchoR, t),
            echoOpacity: lerp(ra.fromEchoO, ra.toEchoO, t),
        };
    }

    const nextDots = [];
    for (const d of dotAnims) {
        let angle = lerp(d.fromAngle, d.toAngle, t);
        let dist = lerp(d.fromDist, d.toDist, t);
        let r = lerp(d.fromR, d.toR, t);
        let opacity = lerp(d.fromO, d.toO, t);

        // 0 -> N：先在中心点亮起，再顺滑外移至目标位置
        if (d.mode === "from-center") {
            const appearT = Math.min(1, raw / 0.32);
            const moveT = easeOut(Math.max(0, (raw - 0.1) / 0.9));
            dist = lerp(0, d.toDist, moveT);
            r = lerp(0, d.toR, easeOut(appearT));
            opacity = lerp(0, d.toO, appearT);
        }
        // N -> 0：先从原位置顺滑缩回中心点，临近圆心再消失
        else if (d.mode === "to-center") {
            const moveT = easeOut(Math.min(1, raw / 0.86));
            const fadeT = Math.max(0, (raw - 0.58) / 0.42);
            dist = lerp(d.fromDist, 0, moveT);
            r = lerp(d.fromR, 0, fadeT);
            opacity = lerp(d.fromO, 0, fadeT);
        }
        // 点增加：多出的新点直接在目标位置清脆弹出
        else if (d.mode === "spawn") {
            const popT = easeOut(Math.max(0, (raw - 0.08) / 0.92));
            r = lerp(0, d.toR, popT);
            opacity = lerp(0, d.toO, popT);
        }
        // 点减少：多余的旧点原地缩小淡出
        else if (d.mode === "despawn") {
            const outT = easeOut(Math.min(1, raw / 0.72));
            r = lerp(d.fromR, 0, outT);
            opacity = lerp(d.fromO, 0, outT);
        }

        if (raw < 1 || !d.exiting) {
            nextDots.push({
                id: d.id,
                angle,
                dist,
                r,
                opacity,
                exiting: d.exiting,
            });
        }
    }
    dotStates.value = nextDots;

    if (raw < 1) {
        rafId = requestAnimationFrame(stepAnimation);
    } else {
        rafId = 0;
        morphing.value = false;
    }
}

function transitionTo(nextKind, nextAxis) {
    if (reducedMotion.matches) {
        snapTo(nextKind, nextAxis);
        return;
    }

    const currRing = ringState.value;
    const nextShape = shapeOf(nextKind);

    // 圈的增减：新增圈从当前最近主环半径出现并扩大；减少圈从当前半径缩至目标主环半径并消失
    const hadEcho = currRing.echoOpacity > 0.01;
    const willEcho = nextShape.echoOpacity > 0;
    const fromEchoR = hadEcho ? currRing.echoRadius : currRing.radius;
    const toEchoR = willEcho ? nextShape.echoRadius : nextShape.radius;

    ringAnim = {
        fromRadius: currRing.radius,
        toRadius: nextShape.radius,
        fromMist: currRing.mistOpacity,
        toMist: nextShape.mistOpacity,
        fromCoreR: currRing.coreRadius,
        toCoreR: nextShape.coreRadius,
        fromCoreO: currRing.coreOpacity,
        toCoreO: nextShape.coreOpacity,
        fromEchoR,
        toEchoR,
        fromEchoO: hadEcho ? currRing.echoOpacity : 0,
        toEchoO: nextShape.echoOpacity,
    };

    // 点的有无与增减：仅收集当前活跃（非退场）卫星点与目标卫星点匹配
    const prevActive = dotStates.value.filter((d) => !d.exiting && d.opacity > 0.01 && d.r > 0.01);
    const nextTargets = targetDotsOf(nextKind, nextAxis);
    const plan = [];

    if (prevActive.length === 0 && nextTargets.length > 0) {
        // 0 -> N：全部从中心点出现再滑移到目标位置
        for (const t of nextTargets) {
            plan.push({
                id: ++dotUid,
                mode: "from-center",
                exiting: false,
                fromAngle: t.angle,
                toAngle: t.angle,
                fromDist: 0,
                toDist: t.dist,
                fromR: 0,
                toR: t.r,
                fromO: 0,
                toO: t.opacity,
            });
        }
    } else if (prevActive.length > 0 && nextTargets.length === 0) {
        // N -> 0：全部从原位置收回到中心点再消失
        for (const p of prevActive) {
            plan.push({
                id: p.id,
                mode: "to-center",
                exiting: true,
                fromAngle: p.angle,
                toAngle: p.angle,
                fromDist: p.dist,
                toDist: 0,
                fromR: p.r,
                toR: 0,
                fromO: p.opacity,
                toO: 0,
            });
        }
    } else if (prevActive.length > 0 && nextTargets.length > 0) {
        // M -> N（同数或增减）：已有保留点绕中心沿最短圆弧转到新位置；新增点原地弹出；减少点原地淡出
        const { pairs, extraPrev, extraNext } = matchDots(prevActive, nextTargets);
        for (const [p, t] of pairs) {
            plan.push({
                id: p.id,
                mode: "orbit",
                exiting: false,
                fromAngle: p.angle,
                toAngle: p.angle + shortAngleDelta(p.angle, t.angle),
                fromDist: p.dist,
                toDist: t.dist,
                fromR: p.r,
                toR: t.r,
                fromO: p.opacity,
                toO: t.opacity,
            });
        }
        for (const t of extraNext) {
            plan.push({
                id: ++dotUid,
                mode: "spawn",
                exiting: false,
                fromAngle: t.angle,
                toAngle: t.angle,
                fromDist: t.dist,
                toDist: t.dist,
                fromR: 0,
                toR: t.r,
                fromO: 0,
                toO: t.opacity,
            });
        }
        for (const p of extraPrev) {
            plan.push({
                id: p.id,
                mode: "despawn",
                exiting: true,
                fromAngle: p.angle,
                toAngle: p.angle,
                fromDist: p.dist,
                toDist: p.dist,
                fromR: p.r,
                toR: 0,
                fromO: p.opacity,
                toO: 0,
            });
        }
    }

    dotAnims = plan;
    cancelAnimationFrame(rafId);
    morphing.value = true;
    animStart = performance.now();
    rafId = requestAnimationFrame(stepAnimation);
}

watch(
    () => [props.kind, props.axis],
    ([nextKind, nextAxis]) => {
        transitionTo(nextKind, nextAxis);
    },
);

watch(
    () => props.pressed,
    (now, prev) => {
        if (now && !prev) rippleTick.value += 1;
    },
);

onUnmounted(() => {
    cancelAnimationFrame(rafId);
});

const renderedDots = computed(() =>
    dotStates.value.map((d) => ({
        id: d.id,
        cx: (22 + Math.cos(d.angle) * d.dist).toFixed(2),
        cy: (22 + Math.sin(d.angle) * d.dist).toFixed(2),
        r: Math.max(0, d.r).toFixed(2),
        opacity: Math.max(0, Math.min(1, d.opacity)).toFixed(3),
    })),
);

const rootStyle = computed(() => {
    const scale = props.size > 0 ? Math.pow(22 / props.size, 0.55) : 1;
    const style = { "--sw": scale.toFixed(3) };
    if (props.size > 0) {
        const box = `${props.size * 2}px`;
        style.width = box;
        style.height = box;
    }
    return style;
});

const echoDriftStyle = computed(() => ({
    transform: `translate(${props.echoX.toFixed(2)}px, ${props.echoY.toFixed(2)}px)`,
}));
</script>

<template>
    <svg
        viewBox="0 0 44 44"
        aria-hidden="true"
        class="cursor-glyph"
        :data-glyph="kind"
        :data-axis="axis"
        :class="[`is-${kind}`, { pressed, 'is-vertical': axis === 'y', 'is-morphing': morphing }]"
        :style="rootStyle"
    >
        <defs>
            <radialGradient :id="mistId" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#fffef9" stop-opacity="0.6" />
                <stop offset="68%" stop-color="#fffef9" stop-opacity="0.2" />
                <stop offset="100%" stop-color="#fffef9" stop-opacity="0.04" />
            </radialGradient>
        </defs>

        <!-- 外层额外回声圈：新增从主环扩大，消失缩回主环，静止带微惯性尾随与轻盈呼吸 -->
        <g v-if="ringState.echoOpacity > 0.004" class="echo-drift" :style="echoDriftStyle">
            <g class="echo-motion">
                <circle
                    class="echo-rim"
                    cx="22"
                    cy="22"
                    :r="ringState.echoRadius.toFixed(2)"
                    :opacity="ringState.echoOpacity.toFixed(3)"
                />
                <circle
                    class="echo-line"
                    cx="22"
                    cy="22"
                    :r="ringState.echoRadius.toFixed(2)"
                    :opacity="ringState.echoOpacity.toFixed(3)"
                />
            </g>
        </g>

        <!-- 按压瞬间向外荡开的轻盈光圈涟漪 -->
        <circle
            v-if="rippleTick > 0"
            :key="rippleTick"
            class="ripple-ring"
            cx="22"
            cy="22"
            :r="ringState.radius.toFixed(2)"
        />

        <!-- 主体星环组：严格 1:1 锁定热区落点 (22, 22) -->
        <g class="constellation">
            <!-- 命运2风格半透明光雾核心 -->
            <circle
                class="mist-fill"
                cx="22"
                cy="22"
                :r="ringState.radius.toFixed(2)"
                :opacity="ringState.mistOpacity.toFixed(3)"
                :fill="`url(#${mistId})`"
            />

            <!-- 主圆环：克制的深色光学微衬 + 晶莹珍珠亮线 -->
            <circle class="orbit primary-rim" cx="22" cy="22" :r="ringState.radius.toFixed(2)" />
            <circle class="orbit primary-line" cx="22" cy="22" :r="ringState.radius.toFixed(2)" />

            <!-- 中心落点微光锚点 -->
            <circle
                class="core-dot"
                cx="22"
                cy="22"
                :r="ringState.coreRadius.toFixed(2)"
                :opacity="ringState.coreOpacity.toFixed(3)"
            />

            <!-- 语义轨道星点组（支持 0↔N 中心收放、M↔N 绕心圆弧旋转与增减弹出淡出） -->
            <g class="dots-motion">
                <circle
                    v-for="dot in renderedDots"
                    :key="dot.id"
                    class="dot"
                    :cx="dot.cx"
                    :cy="dot.cy"
                    :r="dot.r"
                    :opacity="dot.opacity"
                />
            </g>
        </g>
    </svg>
</template>

<style scoped>
.cursor-glyph {
    display: block;
    width: 44px;
    height: 44px;
    overflow: visible;
    --rim: rgba(16, 20, 26, 0.8);
    --rim-soft: rgba(16, 20, 26, 0.5);
    --pearl: #fffef9;
    --pearl-soft: rgba(255, 254, 249, 0.88);
    filter: drop-shadow(0 0.6px 1.2px rgba(14, 18, 24, 0.24));
}

.constellation,
.echo-motion,
.dots-motion,
.ripple-ring {
    transform-origin: 22px 22px;
}

.constellation {
    transition: transform 120ms var(--d-ease);
}

.pressed .constellation {
    transform: scale(0.84);
}

.orbit {
    fill: none;
}

.primary-rim {
    stroke: var(--rim);
    stroke-width: calc(2.58px * var(--sw, 1));
}

.primary-line {
    stroke: var(--pearl);
    stroke-width: calc(1.38px * var(--sw, 1));
}

.echo-rim,
.echo-line {
    fill: none;
}

.echo-rim {
    stroke: var(--rim-soft);
    stroke-width: calc(1.65px * var(--sw, 1));
}

.echo-line {
    stroke: var(--pearl-soft);
    stroke-width: calc(0.82px * var(--sw, 1));
}

.pressed .echo-motion {
    transform: scale(0.92);
}

.core-dot {
    fill: var(--pearl);
    stroke: var(--rim);
    stroke-width: calc(1.45px * var(--sw, 1));
    paint-order: stroke fill;
}

.dot {
    fill: var(--pearl);
    stroke: var(--rim);
    stroke-width: calc(1.45px * var(--sw, 1));
    paint-order: stroke fill;
}

.ripple-ring {
    fill: none;
    stroke: var(--pearl);
    stroke-width: calc(0.92px * var(--sw, 1));
    opacity: 0;
    animation: cursor-ripple 380ms cubic-bezier(0.18, 0.88, 0.32, 1) forwards;
}

/* 静止稳定态下的轻盈微动效 */
.is-idle:not(.pressed):not(.is-morphing) .echo-motion {
    animation: cursor-breathe 3.4s ease-in-out infinite;
}

.is-pointer:not(.pressed):not(.is-morphing) .echo-motion {
    animation: cursor-focus-pulse 2.2s ease-in-out infinite;
}

.is-drag:not(.pressed):not(.is-morphing):not(.is-vertical) .dots-motion {
    animation: cursor-drag-glide-x 1.9s ease-in-out infinite;
}

.is-drag.is-vertical:not(.pressed):not(.is-morphing) .dots-motion {
    animation: cursor-drag-glide-y 1.9s ease-in-out infinite;
}

.is-text:not(.is-morphing) .dots-motion {
    animation: cursor-text-cadence 1.75s ease-in-out infinite;
}

.is-cross:not(.pressed):not(.is-morphing) .dots-motion {
    animation: cursor-cross-poise 2.4s ease-in-out infinite;
}

.is-cross.pressed .dots-motion {
    transform: scale(0.84);
    transition: transform 110ms var(--d-ease);
}

.is-disabled {
    opacity: 0.92;
}

@keyframes cursor-breathe {
    0%,
    100% {
        transform: scale(1);
        opacity: 1;
    }
    50% {
        transform: scale(1.055);
        opacity: 0.62;
    }
}

@keyframes cursor-focus-pulse {
    0%,
    100% {
        transform: scale(1);
        opacity: 1;
    }
    50% {
        transform: scale(0.95);
        opacity: 0.72;
    }
}

@keyframes cursor-drag-glide-x {
    0%,
    100% {
        transform: scaleX(1);
    }
    50% {
        transform: scaleX(1.07);
    }
}

@keyframes cursor-drag-glide-y {
    0%,
    100% {
        transform: scaleY(1);
    }
    50% {
        transform: scaleY(1.07);
    }
}

@keyframes cursor-text-cadence {
    0%,
    100% {
        transform: scaleY(1);
        opacity: 1;
    }
    50% {
        transform: scaleY(0.94);
        opacity: 0.58;
    }
}

@keyframes cursor-cross-poise {
    0%,
    100% {
        transform: scale(1);
    }
    50% {
        transform: scale(0.94);
    }
}

@keyframes cursor-ripple {
    0% {
        transform: scale(0.96);
        opacity: 0.72;
    }
    100% {
        transform: scale(1.85);
        opacity: 0;
    }
}

@media (prefers-reduced-motion: reduce) {
    .cursor-glyph *,
    .cursor-glyph *::before,
    .cursor-glyph *::after {
        transition: none !important;
        animation: none !important;
    }
    .ripple-ring {
        display: none;
    }
}
</style>
