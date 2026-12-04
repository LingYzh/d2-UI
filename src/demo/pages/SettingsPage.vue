<script setup>
import { computed, reactive, ref } from "vue";
import { DestinyButton, DestinySettingRow, useDestinyContext } from "@lib/index.js";
import { THEME_PALETTES } from "../data/guardianData.js";

const props = defineProps({
    currentTheme: { type: String, default: "twilight" },
});

const emit = defineEmits(["update:theme"]);
const ctx = useDestinyContext();

const categories = [
    { key: "video", label: "画面" },
    { key: "controls", label: "指针与交互" },
    { key: "audio", label: "声音" },
    { key: "theme", label: "主题与外观" },
];

const activeCat = ref("video");

const settings = reactive({
    windowMode: "全屏",
    resolution: "2560 × 1440",
    vsync: "144 帧",
    fov: 95,
    textureQuality: "最高",
    shadowQuality: "高",
    dof: "中",
    motionBlur: false,
    filmGrain: false,
    masterVol: 80,
    sfxVol: 75,
    bgMute: true,
});

const vramUsed = computed(() => {
    let mb = 2200;
    if (settings.resolution.includes("2560")) {
        mb += 680;
    }
    if (settings.textureQuality === "最高") {
        mb += 920;
    } else if (settings.textureQuality === "高") {
        mb += 520;
    }
    if (settings.shadowQuality === "最高") {
        mb += 440;
    }
    return mb;
});

function selectCategory(key) {
    activeCat.value = key;
    ctx.playSound("page");
}

function resetDefaults() {
    settings.windowMode = "全屏";
    settings.resolution = "2560 × 1440";
    settings.vsync = "144 帧";
    settings.fov = 95;
    settings.textureQuality = "最高";
    settings.shadowQuality = "高";
    settings.dof = "中";
    settings.motionBlur = false;
    ctx.setCursorMode("pc");
    emit("update:theme", "twilight");
    ctx.playSound("complete");
    ctx.notify("已恢复全部设置为 9.7.0.7 默认方案", "gold");
}
</script>

<template>
    <div class="set-page d-scroll">
        <div class="set-layout">
            <!-- 9.7.0.7 实机设置页左侧分类栏：选中态纯白实心底反色黑字 -->
            <aside class="set-sidebar" aria-label="设置分类">
                <span class="d-eyebrow">SETTINGS · 9.7.0.7</span>
                <div class="set-cat-list">
                    <DestinyButton
                        v-for="cat in categories"
                        :key="cat.key"
                        variant="invert"
                        size="lg"
                        block
                        :active="activeCat === cat.key"
                        sound=""
                        @click="selectCategory(cat.key)"
                    >
                        {{ cat.label }}
                    </DestinyButton>
                </div>

                <div class="set-sidebar-foot">
                    <DestinyButton variant="danger" block :hold-duration="900" @hold-complete="resetDefaults">
                        按住恢复默认
                    </DestinyButton>
                </div>
            </aside>

            <!-- 右侧配置明细面板 -->
            <section class="set-main">
                <template v-if="activeCat === 'video'">
                    <div class="vram-box">
                        <div class="vram-head d-tabular">
                            <span>显存使用 {{ vramUsed }}MB / 16253MB</span>
                            <small>选择应用以锁定更改</small>
                        </div>
                        <div class="vram-track">
                            <i :style="{ width: `${Math.min(100, (vramUsed / 16253) * 100)}%` }"></i>
                        </div>
                    </div>

                    <div class="d-rule-title">画面基础设置</div>
                    <DestinySettingRow
                        v-model="settings.windowMode"
                        label="窗口模式"
                        type="select"
                        :options="['全屏', '无边框窗口', '窗口化']"
                    />
                    <DestinySettingRow
                        v-model="settings.resolution"
                        label="分辨率"
                        type="select"
                        :options="['1920 × 1080', '2560 × 1440', '3840 × 2160']"
                    />
                    <DestinySettingRow
                        v-model="settings.vsync"
                        label="垂直同步"
                        type="select"
                        :options="['关', '60 帧', '144 帧', '240 帧']"
                    />
                    <DestinySettingRow
                        v-model="settings.fov"
                        label="视野 (FOV)"
                        type="range"
                        :min="75"
                        :max="105"
                        :step="5"
                        unit="°"
                    />

                    <div class="d-rule-title">画面高级设置</div>
                    <DestinySettingRow
                        v-model="settings.textureQuality"
                        label="材质质量"
                        type="select"
                        :options="['低', '中', '高', '最高']"
                    />
                    <DestinySettingRow
                        v-model="settings.shadowQuality"
                        label="阴影质量"
                        type="select"
                        :options="['低', '中', '高', '最高']"
                    />
                    <DestinySettingRow
                        v-model="settings.dof"
                        label="景深"
                        type="select"
                        :options="['关', '低', '中', '最高']"
                    />
                    <DestinySettingRow v-model="settings.motionBlur" label="动态模糊" type="toggle" />
                    <DestinySettingRow v-model="settings.filmGrain" label="胶片颗粒" type="toggle" />
                </template>

                <template v-else-if="activeCat === 'controls'">
                    <div class="d-rule-title">全局光标与磁吸阻尼体验</div>
                    <DestinySettingRow
                        :model-value="ctx.cursorMode.value"
                        label="光标显示模式"
                        description="切换 PC 9.7.0.7 实机锐利白箭头，或经典《命运2》双环磁吸手柄光标"
                        type="select"
                        :options="[
                            { label: 'PC 锐利白箭头 (默认)', value: 'pc' },
                            { label: '手柄双环磁吸光标', value: 'ring' },
                            { label: '系统原生指针', value: 'native' },
                        ]"
                        @update:model-value="ctx.setCursorMode($event)"
                    />
                </template>

                <template v-else-if="activeCat === 'audio'">
                    <div class="d-rule-title">Web Audio 合成器音效控制</div>
                    <DestinySettingRow
                        :model-value="!ctx.muted.value"
                        label="UI 拟物合成音效"
                        description="实时响应全局静音状态，无外部音频资源依赖"
                        type="toggle"
                        @update:model-value="ctx.toggleMute()"
                    />
                    <DestinySettingRow v-model="settings.masterVol" label="主音量" type="range" :min="0" :max="100" :step="5" unit="%" />
                    <DestinySettingRow v-model="settings.sfxVol" label="界面交互音量" type="range" :min="0" :max="100" :step="5" unit="%" />
                    <DestinySettingRow v-model="settings.bgMute" label="非当前窗口时静音" type="toggle" />
                </template>

                <template v-else>
                    <div class="d-rule-title">全局 CSS Variables 主题换肤</div>
                    <DestinySettingRow
                        :model-value="props.currentTheme"
                        label="星云氛围主题"
                        description="通过更改根节点的 --d-mist 与 --d-tint 令牌瞬时换肤"
                        type="select"
                        :options="THEME_PALETTES.map((p) => ({ label: p.name, value: p.key }))"
                        @update:model-value="emit('update:theme', $event)"
                    />
                </template>
            </section>
        </div>
    </div>
</template>

<style scoped>
.set-page {
    height: calc(100svh - var(--d-banner-h) - var(--d-footer-h));
    overflow-y: auto;
    padding: clamp(24px, 5vh, 52px) clamp(18px, 6vw, 88px);
}

.set-layout {
    display: grid;
    grid-template-columns: 220px minmax(0, 820px);
    gap: clamp(22px, 4vw, 56px);
    align-items: start;
}

.set-cat-list {
    display: grid;
    gap: 8px;
    margin-top: 14px;
}

.set-sidebar-foot {
    margin-top: 26px;
    padding-top: 16px;
    border-top: 1px solid var(--d-hairline);
}

.vram-box {
    margin-bottom: 18px;
}

.vram-head {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: var(--d-text-muted);
    margin-bottom: 6px;
}

.vram-track {
    height: 6px;
    background: rgba(220, 226, 232, 0.16);
}

.vram-track i {
    display: block;
    height: 100%;
    background: #ecece4;
    transition: width 220ms var(--d-ease);
}

@media (max-width: 820px) {
    .set-layout {
        grid-template-columns: 1fr;
    }
}
</style>
