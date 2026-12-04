<script setup>
import { computed, ref } from "vue";
import { DestinyNameplate, DestinyShell, DestinyTopNav } from "@lib/index.js";
import CharacterPage from "./pages/CharacterPage.vue";
import DashboardPage from "./pages/DashboardPage.vue";
import ShowcasePage from "./pages/ShowcasePage.vue";
import SettingsPage from "./pages/SettingsPage.vue";

const activeTab = ref("character");
const theme = ref("twilight");
const modalOpen = ref(false);

const navTabs = [
    { key: "dashboard", label: "控制台", icon: "◈" },
    { key: "showcase", label: "组件展厅" },
    { key: "character", label: "角色" },
    { key: "settings", label: "设置", icon: "⚙" },
];

const activeLabel = computed(() => navTabs.find((t) => t.key === activeTab.value)?.label || "角色");
</script>

<template>
    <DestinyShell
        :theme="theme"
        initial-cursor="pc"
        :show-arrival="true"
        :parallax-paused="modalOpen"
        :footer-label="`DESTINY UI · ${activeLabel}`"
    >
        <template #header>
            <DestinyTopNav v-model="activeTab" :tabs="navTabs" :shortcut-disabled="modalOpen">
                <template #left>
                    <DestinyNameplate
                        title="暮星"
                        subtitle="第 28 赛季"
                        badge="③ 新秀"
                        :metrics="[
                            { icon: '✦', value: '2,885' },
                            { icon: '⌖', value: '15,370' },
                        ]"
                    />
                </template>
            </DestinyTopNav>
        </template>

        <CharacterPage
            v-if="activeTab === 'character'"
            :current-theme="theme"
            @update:theme="theme = $event"
            @modal-change="modalOpen = $event"
        />
        <DashboardPage v-else-if="activeTab === 'dashboard'" />
        <ShowcasePage v-else-if="activeTab === 'showcase'" />
        <SettingsPage v-else :current-theme="theme" @update:theme="theme = $event" />

        <template #footer-left>
            <span class="demo-footer-tip">按 <kbd>A</kbd> / <kbd>D</kbd> 切换页面 · 右下角可切换手柄磁吸光标与静音</span>
        </template>
    </DestinyShell>
</template>

<style scoped>
.demo-footer-tip {
    margin-left: 10px;
    font-size: 11px;
    color: var(--d-text-dim);
}

@media (max-width: 720px) {
    .demo-footer-tip {
        display: none;
    }
}
</style>
