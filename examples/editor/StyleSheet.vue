<script setup>
import {
    FnBrand as BrandLockup,
    FnSelect as FormSelect,
    FnRange as FormRange,
    FnColor as FormColor,
    FnSwitch as FormToggle,
    FnScrollArea as OverlayScroll,
    FnCursorGlyph as CursorGlyph,
    cursorModes,
} from "@destiny/editor/index.js";
import { ref } from "vue";
import { FnTabs } from "@destiny/editor/index.js";
import ControlSamples from "./ControlSamples.vue";
import tea from "./tea.webp";
const props = defineProps({ cursorSize: { type: Number, default: 28 } });
const emit = defineEmits(["update:cursorSize"]);
const kind = ref("idle"),
    background = ref("paper"),
    custom = ref("#bd4f63");
const specimen = ref(true),
    specimenPressed = ref(false),
    opacity = ref(100);
const sections = ["表单与排版", "导航与操作", "光标与标志"];
const section = ref(sections[0]);
const grounds = [
    { value: "paper", label: "纸白", color: "#f2ece0" },
    { value: "night", label: "墨黑", color: "#16191d" },
    { value: "gray", label: "中灰", color: "#808080" },
    { value: "photo", label: "照片", color: "#836240" },
    { value: "custom", label: "自选色", color: "" },
];
</script>
<template>
    <section class="style-sheet-shell" aria-label="组件样本">
        <OverlayScroll class="style-sheet-scroll" content-class="style-sheet">
            <header class="sheet-title">
                <div>
                    <small>FRAMENOTE / COMPONENTS</small>
                    <h1>组件样本</h1>
                </div>
            </header>
            <FnTabs class="catalog-tabs" v-model="section" :options="sections" label="组件分类" />
            <ControlSamples v-show="section !== '光标与标志'" :section="section" />
            <div v-show="section === '光标与标志'" class="sample-layout">
                <div class="brand-tile">
                    <div class="brand-art"><BrandLockup /></div>
                    <h2>取景与批注</h2>
                    <p>折角取景框与字母 F 共用一条竖边，右下留出批注的折页。</p>
                </div>
                <div class="cursor-tests">
                    <FormSelect label="试用光标" v-model="kind" :options="cursorModes" />
                    <div class="surface-choice" aria-label="测试背景">
                        <button
                            v-for="g in grounds"
                            :key="g.value"
                            :aria-pressed="background === g.value"
                            @click="background = g.value"
                        >
                            <i :style="{ background: g.color || custom }"></i>{{ g.label }}</button
                        ><FormColor
                            v-if="background === 'custom'"
                            v-model="custom"
                            compact
                            aria-label="自选背景颜色"
                        />
                    </div>
                    <div
                        class="sample-pad"
                        :data-cursor-sample="kind"
                        :style="
                            background === 'photo'
                                ? { backgroundImage: 'url(' + tea + ')' }
                                : { backgroundColor: grounds.find((g) => g.value === background).color || custom }
                        "
                        @pointerdown="specimenPressed = true"
                        @pointerup="specimenPressed = false"
                        @pointerleave="specimenPressed = false"
                        @pointercancel="specimenPressed = false"
                    >
                        <CursorGlyph
                            v-if="specimen"
                            :kind="kind"
                            :pressed="specimenPressed"
                            class="fixed-specimen"
                            :style="{ opacity: opacity / 100 }"
                        />
                    </div>
                    <div class="specimen-form">
                        <FormToggle class="specimen-toggle" label="显示放大样本" v-model="specimen" />
                        <FormRange
                            label="光标大小"
                            :model-value="props.cursorSize"
                            :min="18"
                            :max="44"
                            :step-size="2"
                            unit="px"
                            @input="(v) => emit('update:cursorSize', v)"
                            @commit="(v) => emit('update:cursorSize', v)"
                        />
                        <FormRange
                            label="样本透明度"
                            :model-value="opacity"
                            @input="(v) => (opacity = v)"
                            @commit="(v) => (opacity = v)"
                        />
                    </div>
                </div>
            </div>
            <div v-show="section === '光标与标志'" class="mode-grid">
                <button
                    v-for="m in cursorModes"
                    :key="m.value"
                    :aria-pressed="kind === m.value"
                    @click="kind = m.value"
                >
                    <CursorGlyph :kind="m.value" /><span>{{ m.label }}</span>
                </button>
            </div>
        </OverlayScroll>
    </section>
</template>
