<script setup>
import { ref } from "vue";
import { DestinyButton, DestinyCard, DestinyNodeMatrix, DestinyStatBar, useDestinyContext } from "@lib/index.js";
import { ETCHED_GLYPHS } from "../data/guardianData.js";

const ctx = useDestinyContext();

const services = ref([
    {
        id: "core",
        title: "先驱遥测网关",
        subtitle: "CLUSTER-01 · 运行稳定",
        rarity: "exotic",
        badge: "ONLINE",
        metrics: [
            { label: "吞吐负载", value: 78, compare: 64 },
            { label: "缓存命中", value: 96, compare: 94 },
            { label: "节点健康", value: 99, compare: 99 },
        ],
    },
    {
        id: "render",
        title: "星轨渲染集群",
        subtitle: "GPU-NODE · 低延迟模式",
        rarity: "legendary",
        badge: "SYNCED",
        metrics: [
            { label: "显存占用", value: 62, compare: 71 },
            { label: "帧率稳定", value: 94, compare: 88 },
            { label: "着色器管线", value: 85, compare: 85 },
        ],
    },
    {
        id: "archive",
        title: "苍白之心冷备库",
        subtitle: "VAULT-04 · 增量快照",
        rarity: "artifact",
        badge: "STANDBY",
        metrics: [
            { label: "存储容量", value: 54, compare: 50 },
            { label: "校验完整", value: 100, compare: 100 },
            { label: "带宽余量", value: 88, compare: 82 },
        ],
    },
]);

const pipelineCols = [
    {
        key: "ingest",
        label: "数据接入",
        options: [
            { label: "实时流式", desc: "WebSocket 低延迟推流", icon: ETCHED_GLYPHS[0] },
            { label: "批量轮询", desc: "节能高吞吐批处理", icon: ETCHED_GLYPHS[1] },
        ],
    },
    {
        key: "filter",
        label: "异常过滤",
        options: [
            { label: "严格校验", desc: "拦截所有非标载荷", icon: ETCHED_GLYPHS[2] },
            { label: "宽容降级", desc: "自动修补缺失字段", icon: ETCHED_GLYPHS[3] },
        ],
    },
    {
        key: "route",
        label: "分发策略",
        options: [
            { label: "就近路由", desc: "按延迟自动调度", icon: ETCHED_GLYPHS[4] },
            { label: "主备容灾", desc: "双活高可用镜像", icon: ETCHED_GLYPHS[5] },
        ],
    },
    {
        key: "audit",
        label: "审计等级",
        options: [
            { label: "全量追踪", desc: "保留完整调用链", icon: ETCHED_GLYPHS[6] },
            { label: "采样记录", desc: "仅保留关键异常", icon: ETCHED_GLYPHS[0] },
        ],
    },
];

const pipelineState = ref([0, 0, 0, 0]);
const showCompare = ref(true);

function triggerDeploy() {
    ctx.playSound("complete");
    ctx.notify("已下发新管线配置到全部集群节点", "gold");
}

function triggerPurge() {
    ctx.playSound("complete");
    ctx.notify("已安全清空过期的遥测缓存快照", "danger");
}
</script>

<template>
    <div class="dash-page d-scroll">
        <header class="dash-header">
            <div>
                <span class="d-eyebrow">GENERIC PAGE TEMPLATE / 通用业务控制台</span>
                <h1 class="d-heading dash-title">轨道遥测控制台</h1>
            </div>

            <div class="dash-actions">
                <DestinyButton variant="invert" :active="showCompare" @click="showCompare = !showCompare">
                    {{ showCompare ? "隐藏基线对比" : "开启基线对比" }}
                </DestinyButton>
                <DestinyButton variant="exotic" @click="triggerDeploy">同步集群配置</DestinyButton>
                <DestinyButton variant="danger" :hold-duration="950" @hold-complete="triggerPurge">
                    按住清理缓存
                </DestinyButton>
            </div>
        </header>

        <section class="dash-cards">
            <DestinyCard
                v-for="svc in services"
                :key="svc.id"
                :title="svc.title"
                :subtitle="svc.subtitle"
                :badge="svc.badge"
                :rarity="svc.rarity"
            >
                <div class="dash-metrics">
                    <DestinyStatBar
                        v-for="m in svc.metrics"
                        :key="m.label"
                        :label="m.label"
                        :value="m.value"
                        :compare-value="showCompare ? m.compare : null"
                    />
                </div>

                <template #footer>
                    <span>使用通用 DestinyCard + DestinyStatBar 构建，零游戏硬编码</span>
                </template>
            </DestinyCard>
        </section>

        <section class="dash-pipeline">
            <DestinyCard
                title="通用管线节点配置矩阵"
                subtitle="将武器 Perk 矩阵抽象为通用的多列配置器（DestinyNodeMatrix）"
                rarity="neutral"
            >
                <DestinyNodeMatrix
                    v-model="pipelineState"
                    :columns="pipelineCols"
                    mode="picker"
                    shape="circle"
                    tone="arc"
                />
            </DestinyCard>
        </section>
    </div>
</template>

<style scoped>
.dash-page {
    height: calc(100svh - var(--d-banner-h) - var(--d-footer-h));
    overflow-y: auto;
    padding: clamp(22px, 4vh, 46px) clamp(18px, 6vw, 84px);
}

.dash-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    flex-wrap: wrap;
    gap: 16px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--d-hairline);
    margin-bottom: 24px;
}

.dash-title {
    margin-top: 6px;
    font-size: clamp(26px, 2.8vw, 40px);
}

.dash-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}

.dash-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
    gap: 18px;
    margin-bottom: 22px;
}

.dash-metrics {
    display: grid;
    gap: 10px;
}

.dash-pipeline {
    max-width: 960px;
}
</style>
