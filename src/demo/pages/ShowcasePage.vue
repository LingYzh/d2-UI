<script setup>
import { ref } from "vue";
import {
    DestinyButton,
    DestinyCard,
    DestinyDrawer,
    DestinySlotTile,
    DestinyStatBar,
    useDestinyContext,
} from "@lib/index.js";
import { SLOT_ICONS } from "../data/guardianData.js";

const ctx = useDestinyContext();
const sampleDrawer = ref(false);
const sampleStat = ref(72);
</script>

<template>
    <div class="show-page d-scroll">
        <header class="show-head">
            <span class="d-eyebrow">DESTINY UI · COMPONENT SHOWCASE</span>
            <h1 class="d-heading show-title">通用 Vue 3 组件展厅</h1>
            <p class="show-sub">
                所有组件均从《命运2》9.7.0.7 实机提炼，零第三方 CSS 依赖、纯 CSS Variables 换肤、原生支持双模磁吸光标与 Web Audio 合成音效。
            </p>
        </header>

        <div class="show-grid">
            <DestinyCard title="按钮与长按充能交互" subtitle="DestinyButton" rarity="neutral">
                <div class="show-row">
                    <DestinyButton>默认按钮</DestinyButton>
                    <DestinyButton variant="invert" kbd="Enter">纯白反色</DestinyButton>
                    <DestinyButton variant="exotic">异域金态</DestinyButton>
                    <DestinyButton variant="ghost">幽灵按钮</DestinyButton>
                    <DestinyButton
                        variant="danger"
                        :hold-duration="950"
                        @hold-complete="ctx.notify('长按充能触发成功！', 'gold')"
                    >
                        长按确认操作
                    </DestinyButton>
                </div>
            </DestinyCard>

            <DestinyCard title="瓷砖槽位与大师杰作扫光" subtitle="DestinySlotTile" rarity="legendary">
                <div class="show-row">
                    <DestinySlotTile rarity="exotic" masterwork :tier="5" watermark="✣" element-glyph="✧" ammo-glyph="∞" locked>
                        <div class="demo-tile-art" v-html="SLOT_ICONS[0]"></div>
                    </DestinySlotTile>
                    <DestinySlotTile rarity="legendary" :tier="3" watermark="✣" element-glyph="☀" ammo-glyph="▮">
                        <div class="demo-tile-art" v-html="SLOT_ICONS[1]"></div>
                    </DestinySlotTile>
                    <DestinySlotTile rarity="artifact" :tier="4" watermark="✣">
                        <div class="demo-tile-art" v-html="SLOT_ICONS[4]"></div>
                    </DestinySlotTile>
                    <DestinySlotTile shape="diamond" rarity="solar" size="56px">
                        <span style="font-size: 24px">☀</span>
                    </DestinySlotTile>
                </div>
            </DestinyCard>

            <DestinyCard title="绿涨红跌属性对比条" subtitle="DestinyStatBar" rarity="artifact">
                <div class="show-bars">
                    <DestinyStatBar label="动态数值" :value="sampleStat" :compare-value="65" />
                    <DestinyStatBar label="增益示例" :value="88" :compare-value="70" />
                    <DestinyStatBar label="衰减示例" :value="46" :compare-value="68" />
                </div>
                <div class="show-row" style="margin-top: 12px">
                    <DestinyButton size="sm" variant="invert" @click="sampleStat = Math.max(10, sampleStat - 12)">
                        − 降低数值
                    </DestinyButton>
                    <DestinyButton size="sm" variant="invert" @click="sampleStat = Math.min(100, sampleStat + 12)">
                        + 提升数值
                    </DestinyButton>
                </div>
            </DestinyCard>

            <DestinyCard title="抽屉、通知与双模光标测试" subtitle="DestinyDrawer / useDestinyContext" rarity="exotic">
                <div class="show-row">
                    <DestinyButton variant="invert" @click="sampleDrawer = true">打开侧滑抽屉</DestinyButton>
                    <DestinyButton variant="invert" @click="ctx.cycleCursorMode()">切换光标模式</DestinyButton>
                    <DestinyButton variant="invert" @click="ctx.notify('这是一条通用科幻通知', 'gold')">
                        弹出 Toast
                    </DestinyButton>
                </div>
            </DestinyCard>
        </div>

        <DestinyDrawer
            :open="sampleDrawer"
            side="right"
            eyebrow="DESTINY DRAWER"
            title="通用侧滑毛玻璃抽屉"
            @close="sampleDrawer = false"
        >
            <p class="show-drawer-p">
                支持左右双侧展开、自动 Esc 键盘返回、半透明毛玻璃背景与统一音效联动，可直接用于任意通用业务页面的筛选器或详情面板。
            </p>
        </DestinyDrawer>
    </div>
</template>

<style scoped>
.show-page {
    height: calc(100svh - var(--d-banner-h) - var(--d-footer-h));
    overflow-y: auto;
    padding: clamp(22px, 4vh, 46px) clamp(18px, 6vw, 84px);
}

.show-head {
    margin-bottom: 24px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--d-hairline);
}

.show-title {
    margin-top: 6px;
    font-size: clamp(26px, 2.8vw, 38px);
}

.show-sub {
    margin: 8px 0 0;
    max-width: 760px;
    font-size: 13px;
    color: var(--d-text-muted);
}

.show-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 18px;
}

.show-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
}

.show-bars {
    display: grid;
    gap: 9px;
}

.show-drawer-p {
    margin: 0;
    font-size: 13px;
    line-height: 1.8;
    color: var(--d-text-muted);
}
</style>
