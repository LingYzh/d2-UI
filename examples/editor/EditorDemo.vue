<script setup>
import {
    FnToast,
    FnWorkspace,
    FnBrand as BrandLockup,
    FnIcon as UiIcon,
    FnScrollArea as OverlayScroll,
    FnCursor as RingCursor,
    FnButton as DestinyButton,
} from "@destiny/editor/index.js";
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";
import ToolBar from "./ToolBar.vue";
import LayerPanel from "./LayerPanel.vue";
import InspectorPanel from "./InspectorPanel.vue";
import StyleSheet from "./StyleSheet.vue";
import tea from "./tea.webp";

const rows = [
    { id: "brand", name: "网站标识", type: "文字", symbol: "type", text: "栖物", size: 24, color: "#303127" },
    {
        id: "title",
        name: "系列标题",
        type: "标题 · h1",
        symbol: "heading-1",
        text: "山茶系列",
        size: 56,
        color: "#352f27",
        note: "保留标题周围的留白，让茶器成为首屏的视觉重点。",
    },
    {
        id: "intro",
        name: "商品简介",
        type: "段落 · p",
        symbol: "pilcrow",
        text: "温润的釉面与简洁的器形，为日常茶席留一处安静。",
        size: 19,
        color: "#62594d",
    },
    { id: "image", name: "茶器主图", type: "图像 · WebP", symbol: "image", note: "核对器物在画幅中的位置。" },
    {
        id: "action",
        name: "规格链接",
        type: "链接",
        symbol: "arrow-up-right",
        text: "查看规格",
        size: 15,
        color: "#4b3c32",
    },
    { id: "specs", name: "规格参数", type: "参数组", symbol: "layout-grid" },
];
const layers = ref(rows.map((row) => ({ visible: true, opacity: 100, note: "", ...row })));
const selected = ref("title"),
    mode = ref("select"),
    preview = ref(false),
    samples = ref(location.hash === "#components"),
    compact = ref(false);
const workspace = ref(null);
const current = computed(() => layers.value.find((l) => l.id === selected.value));
const byId = computed(() => Object.fromEntries(layers.value.map((l) => [l.id, l])));
const frames = computed(() => layers.value.filter((l) => l.box));
const past = ref([]),
    future = ref([]);
const area = ref(null),
    paper = ref(null),
    specs = ref(null);
const zoom = ref(1),
    fit = ref(0.75),
    cursorSize = ref(28),
    factor = computed(() => fit.value * zoom.value);
const pageWidth = 820,
    pageHeight = 564;
let observer,
    query,
    sequence = 0,
    drag = null,
    editingKey = null;
const draft = ref(null);
const message = ref("");
let timer;
function notify(value) {
    message.value = value;
    clearTimeout(timer);
    timer = setTimeout(() => (message.value = ""), 1800);
}
function snapshot() {
    return JSON.stringify({ layers: layers.value, selected: selected.value });
}
function checkpoint() {
    past.value.push(snapshot());
    if (past.value.length > 70) past.value.shift();
    future.value = [];
}
function restore(from, to) {
    if (!from.value.length) return;
    to.value.push(snapshot());
    const s = JSON.parse(from.value.pop());
    layers.value = s.layers;
    selected.value = s.selected;
}
function undo() {
    restore(past, future);
}
function redo() {
    restore(future, past);
}
function select(id) {
    selected.value = id;
    workspace.value?.closeDrawer();
}
function edit(key, value, element) {
    if (key === "size") {
        if (!Number.isFinite(value)) return;
        value = Math.round(Math.min(90, Math.max(10, value)));
    }
    if (key === "name") {
        value = value.trim() || current.value.name;
    }
    if (current.value[key] === value) return;
    if (!element || editingKey !== element) checkpoint();
    editingKey = element || null;
    current.value[key] = value;
}
function endEdit() {
    editingKey = null;
}
function visibility(id) {
    checkpoint();
    byId.value[id].visible = !byId.value[id].visible;
}
function changeMode(next) {
    mode.value = next;
    draft.value = null;
    drag = null;
}
function display(id) {
    const l = byId.value[id];
    return {
        opacity: l.opacity / 100,
        color: l.color,
        fontFamily: { serif: "SimSun, serif", sans: "var(--d-font-sans)", mono: "var(--d-font-mono)" }[l.family],
        fontWeight: l.weight,
        fontStyle: l.italic ? "italic" : undefined,
        fontSize: l.size ? l.size + "px" : undefined,
        visibility: l.visible ? "visible" : "hidden",
    };
}
function hit(id) {
    if (!preview.value && mode.value === "select") select(id);
}
function spot(e) {
    const r = paper.value.getBoundingClientRect();
    return {
        x: Math.max(0, Math.min(pageWidth, (e.clientX - r.left) / factor.value)),
        y: Math.max(0, Math.min(pageHeight, (e.clientY - r.top) / factor.value)),
    };
}
function begin(e) {
    if (preview.value || mode.value !== "frame" || e.button !== 0 || drag) return;
    drag = { ...spot(e), pointer: e.pointerId };
    paper.value.setPointerCapture(e.pointerId);
    draft.value = null;
    e.preventDefault();
}
function update(e) {
    if (!drag || e.pointerId !== drag.pointer) return;
    const p = spot(e);
    draft.value = {
        x: Math.min(p.x, drag.x),
        y: Math.min(p.y, drag.y),
        width: Math.abs(p.x - drag.x),
        height: Math.abs(p.y - drag.y),
    };
}
function finish(e) {
    if (!drag || e.pointerId !== drag.pointer) return;
    update(e);
    const box = draft.value;
    drag = null;
    draft.value = null;
    if (box && box.width >= 8 && box.height >= 8) {
        checkpoint();
        const id = "region-" + ++sequence;
        layers.value.push({
            id,
            name: "自由区域 " + sequence,
            type: "自由框",
            symbol: "square-dashed",
            box,
            opacity: 100,
            visible: true,
            note: "",
        });
        selected.value = id;
        mode.value = "select";
        notify("已创建自由区域");
    }
}
function rectStyle(box) {
    return { left: box.x + "px", top: box.y + "px", width: box.width + "px", height: box.height + "px" };
}
function scaleBy(delta) {
    zoom.value = Number(Math.max(0.4, Math.min(2, zoom.value + delta)).toFixed(2));
}
function resizeCursor(delta) {
    cursorSize.value = Math.max(18, Math.min(44, cursorSize.value + delta));
}
function refit() {
    if (area.value?.clientWidth)
        fit.value = Math.min(1.25, (area.value.clientWidth - (compact.value ? 28 : 62)) / pageWidth);
}
function onSize() {
    compact.value = query.matches;
    nextTick(refit);
}
function changePreview() {
    preview.value = !preview.value;
    drag = null;
    draft.value = null;
}
function keydown(e) {
    if (samples.value) {
        if (e.key === "Escape") samples.value = false;
        return;
    }
    if (e.target.closest("[role=listbox]")) return;
    if (e.target.closest("input,textarea,select,[contenteditable=true]")) return;
    const k = e.key.toLowerCase();
    if (k === "escape") {
        if (preview.value) changePreview();
        else if (drag) changeMode("select");
        else workspace.value?.closeDrawer();
        return;
    }
    if (preview.value || e.altKey) return;
    if ((e.ctrlKey || e.metaKey) && ["z", "y"].includes(k)) {
        e.preventDefault();
        if (k === "y" || e.shiftKey) restore(future, past);
        else restore(past, future);
        return;
    }
    if (e.ctrlKey || e.metaKey || e.repeat) return;
    if (k === "v" || k === "f") {
        changeMode(k === "v" ? "select" : "frame");
        e.preventDefault();
    }
}
function specClick() {
    if (preview.value) {
        specs.value.scrollIntoView({ block: "nearest" });
        notify("规格参数 · 陶瓷 / 景德镇");
    } else hit("action");
}
onMounted(() => {
    query = window.matchMedia("(max-width: 960px)");
    onSize();
    query.addEventListener("change", onSize);
    observer = new ResizeObserver(refit);
    observer.observe(area.value);
    window.addEventListener("keydown", keydown);
});
onUnmounted(() => {
    observer?.disconnect();
    query?.removeEventListener("change", onSize);
    window.removeEventListener("keydown", keydown);
    clearTimeout(timer);
});
</script>

<template>
    <main class="editor d-theme fn-ui" :class="{ preview }">
        <header class="masthead">
            <BrandLockup /><span class="mast-rule"></span>
            <span class="projectname">栖物 <span>/</span> 山茶系列</span>
            <div class="head-actions">
                <DestinyButton
                    v-if="!preview"
                    variant="invert"
                    size="sm"
                    :active="samples"
                    :aria-pressed="samples"
                    @click="samples = !samples"
                    >{{ samples ? "返回工作台" : "组件样本" }}</DestinyButton
                >
                <DestinyButton
                    v-if="!samples"
                    class="preview-btn"
                    variant="invert"
                    size="sm"
                    :active="preview"
                    @click="changePreview"
                >
                    <UiIcon :name="preview ? 'corner-up-left' : 'play'" :size="13" :stroke-width="1.8" />{{
                        preview ? "返回编辑" : "预览网页"
                    }}
                </DestinyButton>
            </div>
        </header>
        <Transition name="sheet-fade">
            <StyleSheet v-if="samples" v-model:cursor-size="cursorSize" />
        </Transition>
        <Transition name="toolbar-drop">
            <ToolBar
                v-if="!preview && !samples"
                :mode="mode"
                :undoable="!!past.length"
                :redoable="!!future.length"
                @mode="changeMode"
                @undo="undo"
                @redo="redo"
            />
        </Transition>
        <FnWorkspace ref="workspace" v-show="!samples" class="workspace" left-label="图层" right-label="属性" :hide-panels="preview">
            <template #left>
                <LayerPanel :layers="layers" :selected="selected" @select="select" @visibility="visibility" />
            </template>
            <section ref="area" class="stage" aria-label="画布">
                <div class="stage-header">
                    <span><i></i>设计画布</span><span>820 × 564</span>
                </div>
                <OverlayScroll
                    class="stage-scroll-host"
                    viewport-class="stage-scroll"
                    content-class="stage-scroll-content"
                    both
                >
                    <div class="canvas-wrap" :style="{ width: pageWidth * factor + 'px' }">
                        <div class="art-label">
                            <UiIcon name="frame" :size="13" class="artboard-icon" />山茶系列
                            <small>商品详情页</small>
                        </div>
                        <div class="scaled" :style="{ height: pageHeight * factor + 'px' }">
                            <article
                                ref="paper"
                                class="paper"
                                :class="{ 'draw-mode': mode === 'frame' && !preview }"
                                :style="{
                                    width: pageWidth + 'px',
                                    height: pageHeight + 'px',
                                    transform: 'scale(' + factor + ')',
                                }"
                                @pointerdown="begin"
                                @pointermove="update"
                                @pointerup="finish"
                                @pointercancel="
                                    drag = null;
                                    draft = null;
                                "
                            >
                                <header class="paper-nav">
                                    <span
                                        data-hit="brand"
                                        :class="{ marked: selected === 'brand' }"
                                        :style="display('brand')"
                                        @click="hit('brand')"
                                        >{{ byId.brand.text }} <em>QIWU</em></span
                                    ><small>器物收藏　 /　 茶器</small>
                                </header>
                                <div class="paper-main">
                                    <div class="paper-copy">
                                        <div class="collection">春季器物 <i></i> 茶器</div>
                                        <h1
                                            data-hit="title"
                                            :data-tag="byId.title.name"
                                            :class="{ marked: selected === 'title' }"
                                            :style="display('title')"
                                            @click="hit('title')"
                                        >
                                            {{ byId.title.text }}
                                        </h1>
                                        <em class="latin">Camellia</em>
                                        <p
                                            data-hit="intro"
                                            :class="{ marked: selected === 'intro' }"
                                            :style="display('intro')"
                                            @click="hit('intro')"
                                        >
                                            {{ byId.intro.text }}
                                        </p>
                                        <button
                                            data-hit="action"
                                            :class="{ marked: selected === 'action' }"
                                            :style="display('action')"
                                            @click="specClick"
                                        >
                                            {{ byId.action.text }}　↘
                                        </button>
                                    </div>
                                    <figure
                                        data-hit="image"
                                        :class="{ marked: selected === 'image' }"
                                        :style="display('image')"
                                        @click="hit('image')"
                                    >
                                        <img
                                            :style="{ objectFit: byId.image.fit || 'cover' }"
                                            :src="tea"
                                            alt="暖褐色桌面上的白釉盖碗与茶杯"
                                            draggable="false"
                                        />
                                    </figure>
                                </div>
                                <div
                                    ref="specs"
                                    class="specs"
                                    data-hit="specs"
                                    :class="{ marked: selected === 'specs' }"
                                    :style="display('specs')"
                                    @click="hit('specs')"
                                >
                                    <div><small>材质</small><strong>陶瓷</strong></div>
                                    <div><small>产地</small><strong>景德镇</strong></div>
                                    <div><small>工艺</small><strong>手工施釉</strong></div>
                                </div>
                                <TransitionGroup v-if="!preview" name="region-pop">
                                    <button
                                        v-for="region in frames.filter((r) => r.visible)"
                                        :key="region.id"
                                        :data-hit="region.id"
                                        class="region"
                                        :class="{ marked: region.id === selected }"
                                        :style="[rectStyle(region.box), display(region.id)]"
                                        @click.stop="hit(region.id)"
                                        :aria-label="region.name"
                                    >
                                        <span>{{ region.name }}</span>
                                    </button>
                                </TransitionGroup>
                                <div v-if="draft" class="region draft" :style="rectStyle(draft)"></div>
                            </article>
                        </div>
                    </div>
                </OverlayScroll>
                <div class="stage-foot">
                    <span>{{
                        preview
                            ? "预览网页"
                            : mode === "frame"
                              ? "在画布上拖出自由区域"
                              : "已选择 · " + current.name
                    }}</span>
                    <div class="stage-controls">
                        <div class="zoom cursor-sizer" aria-label="光标大小">
                            <span class="sizer-label">光标</span>
                            <button aria-label="缩小光标" @click="resizeCursor(-2)">
                                <UiIcon name="minus" :size="12" :stroke-width="1.8" /></button
                            ><button aria-label="重置光标大小" title="点击重置为 28px" @click="cursorSize = 28">
                                {{ cursorSize }}px</button
                            ><button aria-label="放大光标" @click="resizeCursor(2)">
                                <UiIcon name="plus" :size="12" :stroke-width="1.8" />
                            </button>
                        </div>
                        <span class="stage-sep" aria-hidden="true"></span>
                        <div class="zoom">
                            <button aria-label="缩小" @click="scaleBy(-0.1)">
                                <UiIcon name="minus" :size="12" :stroke-width="1.8" /></button
                            ><button aria-label="适应画布" title="适应画布" @click="zoom = 1">
                                {{ Math.round(factor * 100) }}%</button
                            ><button aria-label="放大" @click="scaleBy(0.1)">
                                <UiIcon name="plus" :size="12" :stroke-width="1.8" />
                            </button>
                        </div>
                    </div>
                </div>
            </section>
            <template #right>
                <InspectorPanel :layer="current" @edit="edit" @end-edit="endEdit" />
            </template>
        </FnWorkspace>
        <FnToast :message="message" />
        <RingCursor
            :cross-surface="!preview && mode === 'frame' ? '.paper' : ''"
            :select-surface="preview ? '' : '[data-hit]'"
            :size="cursorSize"
        />
    </main>
</template>
