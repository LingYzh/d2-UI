<script setup>
import { ref, onUnmounted } from "vue";
import {
    FnButton,
    FnColor,
    FnIcon,
    FnInput,
    FnRange,
    FnScrollArea,
    FnSegments,
    FnSelect,
    FnSwitch,
    FnTabs,
    FnTextarea,
    FnToast,
} from "@destiny/editor/index.js";

defineProps({ section: String });
const presets = [
    { value: "serif", label: "宋体 · 衬线" },
    { value: "sans-serif", label: "黑体 · 无衬线" },
    { value: "monospace", label: "等宽字体" },
];
const aligns = [
    { value: "left", label: "左对齐" },
    { value: "center", label: "居中" },
    { value: "right", label: "右对齐" },
];
const fonts = { serif: "SimSun, serif", "sans-serif": "var(--d-font-sans)", monospace: "var(--d-font-mono)" };
const copy = ref("山茶系列"),
    description = ref("一组手工茶器的材质与器形。"),
    font = ref("serif"),
    color = ref("#e8c98a"),
    size = ref(42);
const align = ref("left"),
    frame = ref(true);
const views = ["工具", "图层"];
const icons = {
    工具: ["mouse-pointer-2", "square-dashed", "undo-2", "redo-2", "panel-left", "panel-right", "play", "frame"],
    图层: ["app-window", "heading-1", "type", "pilcrow", "image", "layout-grid", "eye", "eye-off"],
};
const view = ref(views[0]),
    chosen = ref("mouse-pointer-2"),
    applied = ref("mouse-pointer-2");
const notice = ref("");
let noticeTimer;
function applyIcon() {
    applied.value = chosen.value;
    notice.value = "已应用图标 · " + applied.value;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => (notice.value = ""), 1600);
}
onUnmounted(() => clearTimeout(noticeTimer));
</script>
<template>
    <div v-if="section === '表单与排版'" class="catalog-pair">
        <div class="catalog-panel">
            <h2>文字属性</h2>
            <label>标题内容<FnInput v-model="copy" /></label>
            <label>简介<FnTextarea v-model="description" :rows="2" /></label>
            <FnSelect label="预览字体" v-model="font" :options="presets" />
            <div><span>文字颜色</span><FnColor aria-label="文字色值" v-model="color" /></div>
            <FnRange label="预览字号" v-model="size" :min="18" :max="64" :step-size="2" unit="px" />
            <FnSegments label="文字对齐" v-model="align" :options="aligns" />
            <FnSwitch label="显示画框" v-model="frame" />
        </div>
        <div class="catalog-proof">
            <div class="proof-meta">
                <span>排版预览</span><output>{{ size }} PX</output>
            </div>
            <div class="proof-body" :class="{ framed: frame }">
                <p :style="{ color, textAlign: align, fontSize: size + 'px', fontFamily: fonts[font] }">
                    {{ copy }}
                </p>
                <small :style="{ textAlign: align }">{{ description }}</small>
            </div>
            <div class="proof-meta">
                <span>{{ presets.find((p) => p.value === font).label }}</span
                ><output>{{ color.toUpperCase() }}</output>
            </div>
        </div>
    </div>
    <div v-else class="catalog-pair">
        <div class="catalog-panel">
            <h2>图标选择</h2>
            <FnTabs label="图标分类" v-model="view" :options="views" />
            <FnScrollArea class="icon-browser">
                <button
                    v-for="icon in icons[view]"
                    :key="icon"
                    type="button"
                    :aria-pressed="icon === chosen"
                    @click="chosen = icon"
                >
                    <FnIcon :name="icon" :size="17" />{{ icon }}
                </button>
            </FnScrollArea>
            <div class="catalog-actions">
                <FnButton variant="invert" :disabled="chosen === applied" @click="applyIcon">应用图标</FnButton>
                <FnButton variant="ghost" :disabled="chosen === applied" @click="chosen = applied"
                    >还原选择</FnButton
                >
            </div>
        </div>
        <div class="catalog-proof">
            <div class="proof-meta"><span>当前图标</span><output>SVG</output></div>
            <div class="proof-icon"><FnIcon :name="applied" :size="64" :stroke-width="1.25" /></div>
            <output class="proof-meta">{{ applied }}</output>
            <FnToast :message="notice" />
        </div>
    </div>
</template>
<style scoped>
.catalog-pair {
    display: grid;
    grid-template-columns: minmax(220px, 0.8fr) minmax(0, 1.2fr);
    gap: 20px;
}
.catalog-panel,
.catalog-proof {
    border: 1px solid var(--fn-line);
    background: var(--fn-panel);
    padding: clamp(14px, 2.2vw, 28px);
}
.catalog-panel {
    display: grid;
    gap: 14px;
    align-content: start;
    font-size: 12px;
}
h2 {
    margin: 0;
    font-weight: 500;
    font-size: 17px;
}
.catalog-panel .form-color {
    display: flex;
    margin-top: 5px;
}
.catalog-proof {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: radial-gradient(at 0% 95%, #353731, transparent 60%), #191d20;
}
.proof-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: var(--fn-muted);
    font-size: 12px;
}
.proof-meta output,
.proof-icon {
    color: var(--fn-gold);
}
.proof-body {
    margin: 22px 0;
    padding: 24px 12px;
    border: 1px solid transparent;
}
.framed {
    border-color: var(--fn-line);
}
.proof-body p {
    margin: 0;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
    line-height: 1.35;
}
.proof-body small {
    display: block;
    margin-top: 8px;
    color: var(--fn-muted);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}
.proof-icon {
    display: grid;
    place-items: center;
    min-height: 160px;
}
.icon-browser {
    height: 180px;
}
.icon-browser button {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    height: 38px;
    padding: 4px 12px;
    background: transparent;
    border: 1px solid transparent;
    font-family: var(--d-font-mono);
}
.icon-browser button:hover {
    border-color: var(--fn-line);
}
.icon-browser button[aria-pressed="true"] {
    background: var(--control-hot);
    color: #17191b;
}
.catalog-actions {
    display: flex;
    gap: 8px;
}
@media (max-width: 730px) {
    .catalog-pair {
        grid-template-columns: minmax(0, 1fr);
    }
    .catalog-proof {
        min-height: 200px;
    }
}
</style>
