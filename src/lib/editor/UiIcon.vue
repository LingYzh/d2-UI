<script setup>
import { computed } from "vue";

// 源自官方 lucide-static v1.87.0（MIT）标准 24×24 线框几何路径
const ICONS = {
    "mouse-pointer-2": [
        [
            "path",
            {
                d: "M13.97 15.76a3 3 0 0 1 1.8-1.8l5.71-2.08a1 1 0 0 0-.1-1.8l-17-7a1 1 0 0 0-1.3 1.3l7 17a1 1 0 0 0 1.86-.04z",
            },
        ],
    ],
    "square-dashed": [
        ["path", { d: "M5 3a2 2 0 0 0-2 2" }],
        ["path", { d: "M19 3a2 2 0 0 1 2 2" }],
        ["path", { d: "M21 19a2 2 0 0 1-2 2" }],
        ["path", { d: "M5 21a2 2 0 0 1-2-2" }],
        ["path", { d: "M9 3h1" }],
        ["path", { d: "M9 21h1" }],
        ["path", { d: "M14 3h1" }],
        ["path", { d: "M14 21h1" }],
        ["path", { d: "M3 9v1" }],
        ["path", { d: "M21 9v1" }],
        ["path", { d: "M3 14v1" }],
        ["path", { d: "M21 14v1" }],
    ],
    "undo-2": [
        ["path", { d: "M9 14 4 9l5-5" }],
        ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" }],
    ],
    "redo-2": [
        ["path", { d: "m15 14 5-5-5-5" }],
        ["path", { d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13" }],
    ],
    "panel-left": [
        ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
        ["path", { d: "M9 3v18" }],
    ],
    "panel-right": [
        ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
        ["path", { d: "M15 3v18" }],
    ],
    play: [
        [
            "path",
            {
                d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
            },
        ],
    ],
    "corner-up-left": [
        ["path", { d: "M20 20v-7a4 4 0 0 0-4-4H4" }],
        ["path", { d: "M9 14 4 9l5-5" }],
    ],
    frame: [
        ["line", { x1: "22", x2: "2", y1: "6", y2: "6" }],
        ["line", { x1: "22", x2: "2", y1: "18", y2: "18" }],
        ["line", { x1: "6", x2: "6", y1: "2", y2: "22" }],
        ["line", { x1: "18", x2: "18", y1: "2", y2: "22" }],
    ],
    "app-window": [
        ["rect", { x: "2", y: "4", width: "20", height: "16", rx: "2" }],
        ["path", { d: "M14 4v4" }],
        ["path", { d: "M18 4v4" }],
        ["path", { d: "M2 8h20" }],
    ],
    type: [
        ["path", { d: "M12 4v16" }],
        ["path", { d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" }],
        ["path", { d: "M9 20h6" }],
    ],
    "heading-1": [
        ["path", { d: "M4 12h8" }],
        ["path", { d: "M4 18V6" }],
        ["path", { d: "M12 18V6" }],
        ["path", { d: "m17 12 3-2v8" }],
    ],
    pilcrow: [
        ["path", { d: "M13 4v16" }],
        ["path", { d: "M17 4v16" }],
        ["path", { d: "M19 4H9.5a4.5 4.5 0 0 0 0 9H13" }],
    ],
    image: [
        ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2" }],
        ["circle", { cx: "9", cy: "9", r: "2" }],
        ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" }],
    ],
    "arrow-up-right": [
        ["path", { d: "M7 7h10v10" }],
        ["path", { d: "M7 17 17 7" }],
    ],
    "layout-grid": [
        ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1" }],
        ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1" }],
        ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1" }],
        ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1" }],
    ],
    eye: [
        [
            "path",
            {
                d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
            },
        ],
        ["circle", { cx: "12", cy: "12", r: "3" }],
    ],
    "eye-off": [
        ["path", { d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49" }],
        ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242" }],
        [
            "path",
            {
                d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
            },
        ],
        ["path", { d: "m2 2 20 20" }],
    ],
    "chevron-down": [["path", { d: "m6 9 6 6 6-6" }]],
    check: [["path", { d: "M20 6 9 17l-5-5" }]],
    minus: [["path", { d: "M5 12h14" }]],
    plus: [
        ["path", { d: "M5 12h14" }],
        ["path", { d: "M12 5v14" }],
    ],
    "folder-open": [
        [
            "path",
            {
                d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",
            },
        ],
    ],
    "folder-plus": [
        ["path", { d: "M12 10v6" }],
        ["path", { d: "M9 13h6" }],
        [
            "path",
            {
                d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
            },
        ],
    ],
    "link-2": [
        ["path", { d: "M9 17H7A5 5 0 0 1 7 7h2" }],
        ["path", { d: "M15 7h2a5 5 0 1 1 0 10h-2" }],
        ["line", { x1: "8", x2: "16", y1: "12", y2: "12" }],
    ],
    download: [
        ["path", { d: "M12 15V3" }],
        ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }],
        ["path", { d: "m7 10 5 5 5-5" }],
    ],
    sun: [
        ["circle", { cx: "12", cy: "12", r: "4" }],
        ["path", { d: "M12 2v2" }],
        ["path", { d: "M12 20v2" }],
        ["path", { d: "m4.93 4.93 1.41 1.41" }],
        ["path", { d: "m17.66 17.66 1.41 1.41" }],
        ["path", { d: "M2 12h2" }],
        ["path", { d: "M20 12h2" }],
        ["path", { d: "m6.34 17.66-1.41 1.41" }],
        ["path", { d: "m19.07 4.93-1.41 1.41" }],
    ],
    moon: [
        [
            "path",
            {
                d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
            },
        ],
    ],
    "trash-2": [
        ["path", { d: "M10 11v6" }],
        ["path", { d: "M14 11v6" }],
        ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }],
        ["path", { d: "M3 6h18" }],
        ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }],
    ],
    copy: [
        ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" }],
        ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }],
    ],
    hand: [
        ["path", { d: "M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2" }],
        ["path", { d: "M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2" }],
        ["path", { d: "M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8" }],
        [
            "path",
            {
                d: "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15",
            },
        ],
    ],
    "maximize-2": [
        ["path", { d: "M15 3h6v6" }],
        ["path", { d: "m21 3-7 7" }],
        ["path", { d: "m3 21 7-7" }],
        ["path", { d: "M9 21H3v-6" }],
    ],
    "refresh-cw": [
        ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" }],
        ["path", { d: "M21 3v5h-5" }],
        ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" }],
        ["path", { d: "M8 16H3v5" }],
    ],
    "arrow-left": [
        ["path", { d: "m12 19-7-7 7-7" }],
        ["path", { d: "M19 12H5" }],
    ],
    "arrow-right": [
        ["path", { d: "M5 12h14" }],
        ["path", { d: "m12 5 7 7-7 7" }],
    ],
    search: [
        ["path", { d: "m21 21-4.34-4.34" }],
        ["circle", { cx: "11", cy: "11", r: "8" }],
    ],
    x: [
        ["path", { d: "M18 6 6 18" }],
        ["path", { d: "m6 6 12 12" }],
    ],
    crosshair: [
        ["circle", { cx: "12", cy: "12", r: "10" }],
        ["line", { x1: "22", x2: "18", y1: "12", y2: "12" }],
        ["line", { x1: "6", x2: "2", y1: "12", y2: "12" }],
        ["line", { x1: "12", x2: "12", y1: "6", y2: "2" }],
        ["line", { x1: "12", x2: "12", y1: "22", y2: "18" }],
    ],
    "sliders-horizontal": [
        ["path", { d: "M10 5H3" }],
        ["path", { d: "M12 19H3" }],
        ["path", { d: "M14 3v4" }],
        ["path", { d: "M16 17v4" }],
        ["path", { d: "M21 12h-9" }],
        ["path", { d: "M21 19h-5" }],
        ["path", { d: "M21 5h-7" }],
        ["path", { d: "M8 10v4" }],
        ["path", { d: "M8 12H3" }],
    ],
};

const props = defineProps({
    name: { type: String, required: true },
    size: { type: [Number, String], default: 15 },
    strokeWidth: { type: [Number, String], default: 1.65 },
});

const nodes = computed(() => ICONS[props.name] || []);
</script>

<template>
    <svg
        class="ui-icon"
        :width="size"
        :height="size"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        :stroke-width="strokeWidth"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
    >
        <component v-for="([tag, attrs], index) in nodes" :key="index" :is="tag" v-bind="attrs" />
    </svg>
</template>

<style scoped>
.ui-icon {
    display: block;
    flex: none;
}
</style>
