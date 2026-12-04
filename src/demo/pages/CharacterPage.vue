<script setup>
import { computed, onMounted, onUnmounted, reactive, ref } from "vue";
import {
    DestinyButton,
    DestinyCard,
    DestinyDrawer,
    DestinyFlyoutPanel,
    DestinyModalStage,
    DestinyNodeMatrix,
    DestinySlotTile,
    DestinyStatBar,
    useDestinyContext,
} from "@lib/index.js";
import {
    ACE_LORE_PARAGRAPHS,
    CHAMPION_COUNTERS,
    ETCHED_GLYPHS,
    GEAR_NAMES,
    PRESET_LOADOUTS,
    SLOT_TYPES,
    SOLAR_EMBLEM_SVG,
    SOLAR_GROUPS,
    STAT_NAMES,
    STAT_PATHS,
    THEME_PALETTES,
    WEAPON_PERK_COLUMNS,
    WEAPON_SOCKET_COLUMNS,
    WEAPON_STAT_NAMES,
    buildGearItem,
} from "../data/guardianData.js";

const props = defineProps({
    currentTheme: { type: String, default: "twilight" },
});

const emit = defineEmits(["update:theme", "modal-change"]);
const ctx = useDestinyContext();

// 角色核心装备与状态
const state = reactive({
    equipped: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    locks: { "0:0": true },
    removed: {},
    mods: {},
    preset: 0,
    solarSkills: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
});

// Flyout 悬浮换装与详情状态
const flyoutSlot = ref(null);
const flyoutAnchor = ref(null);
const flyoutSelectedId = ref(null);
const showMoreInfo = ref(false);
const compareMode = ref(false);
let closeTimer = null;

// 抽屉与信息浮层状态
const activeDrawer = ref(""); // '' | 'loadouts' | 'appearance'
const briefInfo = ref(null); // { title, body, x, y }
const stageEl = ref(null);

// 双模态全屏检视状态
const inspectView = ref(null); // null | { type: 'equipment', slot, id } | { type: 'solar' }
const loreOpen = ref(false);
const previewPerks = ref(null);
const activeSolarDesc = ref({
    title: "烈日枪手 3.0",
    desc: "悬停或点击任意技能、星相与碎片，预览并即时切换战斗风格。",
});

function getMod(slot, id) {
    const key = `${slot}:${id}`;
    if (!state.mods[key]) {
        state.mods[key] = {
            perks: [0, 0, 0, 0, 0],
            sockets: [0, 0, 0, 0, 0],
        };
    }
    return state.mods[key];
}

function getItem(slot, id, modOverride = null) {
    if (state.removed[`${slot}:${id}`]) {
        return null;
    }
    const base = buildGearItem(slot, id, modOverride || state.mods[`${slot}:${id}`]);
    if (!base) {
        return null;
    }
    return {
        ...base,
        locked: Boolean(state.locks[base.key]),
    };
}

function getSlotItems(slot) {
    return (GEAR_NAMES[slot] || []).map((_, id) => getItem(slot, id)).filter(Boolean);
}

const equippedItems = computed(() => state.equipped.map((id, slot) => getItem(slot, id)));

const totalPower = computed(() => {
    const indices = [0, 1, 2, 5, 6, 7, 8, 9];
    const sum = indices.reduce((acc, s) => acc + (equippedItems.value[s]?.power || 0), 0);
    return Math.floor(sum / indices.length);
});

const sixStats = computed(() => {
    const totals = [0, 0, 0, 0, 0, 0];
    for (let s = 5; s < 10; s++) {
        const armor = equippedItems.value[s];
        armor?.stats?.forEach((v, i) => {
            totals[i] += v;
        });
    }
    state.solarSkills.forEach((choice, idx) => {
        totals[idx % 6] += choice * 4;
    });
    return totals.map((v) => Math.max(0, Math.min(200, v)));
});

function counterSources(counterIdx) {
    const list = [];
    for (let s = 0; s < 3; s++) {
        const eq = equippedItems.value[s];
        if (eq && (s + eq.id + state.equipped[4]) % 3 === counterIdx) {
            list.push(`${eq.name} · 神器模组`);
        }
    }
    if (counterIdx === 2) {
        list.push("烈日点燃 · 分支能力");
    }
    if (counterIdx === 0 && state.solarSkills[6] === 0) {
        list.push("焕光武器 · 火炬余烬");
    }
    return list;
}

// Flyout 选中条目与备选网格
const flyoutItem = computed(() => {
    if (flyoutSlot.value === null) {
        return null;
    }
    return getItem(flyoutSlot.value, flyoutSelectedId.value);
});

const flyoutEquippedItem = computed(() => {
    if (flyoutSlot.value === null) {
        return null;
    }
    return getItem(flyoutSlot.value, state.equipped[flyoutSlot.value]);
});

const flyoutBagItems = computed(() => {
    if (flyoutSlot.value === null) {
        return [];
    }
    const eqId = state.equipped[flyoutSlot.value];
    return getSlotItems(flyoutSlot.value).filter((it) => it.id !== eqId);
});

function cancelFlyoutClose() {
    clearTimeout(closeTimer);
}

function scheduleFlyoutClose() {
    cancelFlyoutClose();
    closeTimer = setTimeout(() => {
        flyoutSlot.value = null;
        flyoutAnchor.value = null;
        flyoutSelectedId.value = null;
        compareMode.value = false;
        showMoreInfo.value = false;
    }, 260);
}

function openFlyout(slot, event) {
    if (inspectView.value || activeDrawer.value) {
        return;
    }
    cancelFlyoutClose();
    briefInfo.value = null;
    flyoutSlot.value = slot;
    flyoutAnchor.value = event.currentTarget;
    flyoutSelectedId.value = state.equipped[slot];
}

function closeFlyout() {
    cancelFlyoutClose();
    flyoutSlot.value = null;
    flyoutAnchor.value = null;
    flyoutSelectedId.value = null;
    compareMode.value = false;
    showMoreInfo.value = false;
}

function equipItem(slot, id) {
    if (!getItem(slot, id)) {
        return;
    }
    state.equipped[slot] = id;
    state.preset = -1;
    flyoutSelectedId.value = id;
    ctx.playSound("equip");
    ctx.notify(`已装备 · ${getItem(slot, id).name}`, "gold");
}

function toggleLock(slot, id) {
    const it = getItem(slot, id);
    if (!it) {
        return;
    }
    state.locks[it.key] = !state.locks[it.key];
    ctx.playSound("lock");
    ctx.notify(state.locks[it.key] ? `已锁定 · ${it.name}` : `已解锁 · ${it.name}`);
}

function dismantleItem(slot, id) {
    const it = getItem(slot, id);
    if (!it) {
        return;
    }
    if (it.locked || it.quality === "异域" || state.equipped[slot] === id) {
        ctx.playSound("deny");
        const reason = it.locked
            ? "物品已锁定，无法拆解"
            : it.quality === "异域"
              ? "异域装备受到保护"
              : "请先更换其他装备后再拆解";
        ctx.notify(reason, "danger");
        return;
    }
    state.removed[it.key] = true;
    flyoutSelectedId.value = state.equipped[slot];
    ctx.playSound("complete");
    ctx.notify(`已拆解 · ${it.name} (+4 强化核心)`, "gold");
}

// 抽屉操作
function openDrawer(name) {
    if (inspectView.value) {
        return;
    }
    closeFlyout();
    briefInfo.value = null;
    activeDrawer.value = activeDrawer.value === name ? "" : name;
    ctx.playSound("page");
}

function applyPreset(index) {
    const preset = PRESET_LOADOUTS[index];
    if (!preset) {
        return;
    }
    for (let s = 0; s < 10; s++) {
        const list = getSlotItems(s);
        if (list.length) {
            state.equipped[s] = list[index % list.length].id;
        }
    }
    state.preset = index;
    emit("update:theme", preset.theme);
    ctx.playSound("equip");
    ctx.notify(`已切换配装 · ${preset.name}`, "gold");
}

// 轻量信息浮层（勇士反制 / 六维属性 / 守护者等级）
function showBrief(title, body, event, side = "left") {
    if (inspectView.value || activeDrawer.value) {
        return;
    }
    closeFlyout();
    const anchor = event.currentTarget.getBoundingClientRect();
    const host = stageEl.value?.getBoundingClientRect();
    if (!host) {
        return;
    }
    const width = 252;
    const rawX = side === "right" ? anchor.right - host.left + 10 : anchor.left - host.left - width - 10;
    const x = Math.max(10, Math.min(rawX, host.width - width - 10));
    const y = Math.max(10, Math.min(anchor.top - host.top, host.height - 130));
    briefInfo.value = { title, body, x, y };
}

function statBriefBody(idx, val) {
    const tier = Math.floor(val / 10);
    const bonus = [
        `阶级 ${tier} · 拾取能量球额外回复生命并显著缩减护盾充能延迟。`,
        `阶级 ${tier} · 近战技能冷却缩短 ${Math.min(48, Math.round(val * 0.32))}%，近战伤害提升。`,
        `阶级 ${tier} · 手雷冷却缩短 ${Math.min(50, Math.round(val * 0.34))}%，范围压制增强。`,
        `阶级 ${tier} · 超能充能速度提升并强化黄金枪终结伤害。`,
        `阶级 ${tier} · 猎人闪身冷却缩短 ${Math.min(55, Math.round(val * 0.38))}%，战术循环极速衔接。`,
        `阶级 ${tier} · 对首领武器增伤 +${(val * 0.08).toFixed(1)}%，重弹药掉落率提高。`,
    ];
    return bonus[idx];
}

// 检视页控制
function openEquipmentInspect(slot, id) {
    const it = getItem(slot, id);
    if (!it) {
        return;
    }
    closeFlyout();
    briefInfo.value = null;
    activeDrawer.value = "";
    loreOpen.value = false;
    previewPerks.value = null;
    inspectView.value = { type: "equipment", slot, id };
    emit("modal-change", true);
    ctx.playSound(it.quality === "异域" ? "exotic" : "inspect");
}

function openSolarInspect() {
    closeFlyout();
    briefInfo.value = null;
    activeDrawer.value = "";
    inspectView.value = { type: "solar" };
    emit("modal-change", true);
    ctx.playSound("exotic");
}

function closeInspect() {
    inspectView.value = null;
    loreOpen.value = false;
    previewPerks.value = null;
    emit("modal-change", false);
}

const inspectedItem = computed(() => {
    if (inspectView.value?.type !== "equipment") {
        return null;
    }
    return getItem(inspectView.value.slot, inspectView.value.id);
});

const inspectedPreviewStats = computed(() => {
    if (!inspectedItem.value || !previewPerks.value) {
        return null;
    }
    const mod = getMod(inspectedItem.value.slot, inspectedItem.value.id);
    const candidate = getItem(inspectedItem.value.slot, inspectedItem.value.id, {
        perks: previewPerks.value,
        sockets: mod.sockets,
    });
    return candidate?.stats || null;
});

function updateInspectPerks(nextPerks) {
    if (!inspectedItem.value) {
        return;
    }
    const mod = getMod(inspectedItem.value.slot, inspectedItem.value.id);
    mod.perks = nextPerks;
    previewPerks.value = null;
}

function updateInspectSockets(nextSockets) {
    if (!inspectedItem.value) {
        return;
    }
    const mod = getMod(inspectedItem.value.slot, inspectedItem.value.id);
    mod.sockets = nextSockets;
    // 选择着色器实时联动全局氛围色调
    const shaderIdx = nextSockets[2];
    if (THEME_PALETTES[shaderIdx]) {
        emit("update:theme", THEME_PALETTES[shaderIdx].key);
    }
}

function onPerkPreview({ colIndex, optIndex }) {
    if (!inspectedItem.value) {
        return;
    }
    const mod = getMod(inspectedItem.value.slot, inspectedItem.value.id);
    const next = mod.perks.slice();
    next[colIndex] = optIndex;
    previewPerks.value = next;
}

function updateSolarGroup(offset, values) {
    values.forEach((v, i) => {
        state.solarSkills[offset + i] = v;
    });
}

// 键盘快捷键（Q 比较 / Shift 锁定 / E 传记 / 方向键抽屉）
function onKeydown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) {
        return;
    }
    const key = event.key.toLowerCase();

    if (inspectView.value?.type === "equipment") {
        if (key === "e" && inspectedItem.value?.quality === "异域") {
            loreOpen.value = !loreOpen.value;
            ctx.playSound("page");
        }
        return;
    }

    if (flyoutSlot.value !== null) {
        if (key === "escape") {
            closeFlyout();
        } else if (key === "q") {
            compareMode.value = !compareMode.value;
            ctx.playSound("select");
        } else if (event.key === "Shift") {
            toggleLock(flyoutSlot.value, flyoutSelectedId.value);
        }
        return;
    }

    if (!activeDrawer.value) {
        if (event.key === "ArrowLeft") {
            openDrawer("loadouts");
        } else if (event.key === "ArrowRight" || key === "s") {
            openDrawer("appearance");
        }
    }
}

onMounted(() => window.addEventListener("keydown", onKeydown));
onUnmounted(() => window.removeEventListener("keydown", onKeydown));
</script>

<template>
    <div ref="stageEl" class="char-stage" @click.self="closeFlyout">
        <!-- 左上角职业暗纹标识 -->
        <div class="char-class-marker">
            <span class="d-eyebrow">HUNTER · 9.7.0.7</span>
            <strong class="d-heading">猎人</strong>
            <small>人类 · 烈日枪手</small>
        </div>

        <!-- 中景 2.5D 猎人剪影主视觉 -->
        <div class="char-hero-layer" aria-hidden="true">
            <svg class="demo-hunter-silhouette" viewBox="0 0 360 600">
                <defs>
                    <linearGradient id="cloakGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#8b4246" />
                        <stop offset="55%" stop-color="#4e2931" />
                        <stop offset="100%" stop-color="#1f1b24" />
                    </linearGradient>
                    <linearGradient id="armorGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#f0ece2" />
                        <stop offset="50%" stop-color="#b8b7b2" />
                        <stop offset="100%" stop-color="#4e545c" />
                    </linearGradient>
                </defs>
                <!-- 脚底阴影 -->
                <ellipse cx="180" cy="566" rx="108" ry="18" fill="rgba(8,10,14,0.62)" />
                <!-- 酒红披风 -->
                <path d="M142 104 L218 104 L268 485 L186 520 L108 492 Z" fill="url(#cloakGrad)" opacity="0.92" />
                <!-- 牛仔帽与象牙白面甲 -->
                <ellipse cx="180" cy="70" rx="64" ry="11" fill="#2a2d33" stroke="#e4ded0" stroke-width="1.2" />
                <path d="M150 68 L158 38 L202 38 L210 68 Z" fill="#32353d" />
                <path d="M158 76 C158 64 202 64 202 76 L196 112 L180 122 L164 112 Z" fill="url(#armorGrad)" />
                <path d="M164 88 H196 L192 98 H168 Z" fill="#1b2633" />
                <path d="M170 93 H190" stroke="#f3cf71" stroke-width="2.4" stroke-linecap="round" />
                <!-- 躯干与装甲 -->
                <path d="M134 128 L226 128 L244 208 L214 282 L146 282 L116 208 Z" fill="url(#armorGrad)" />
                <polygon points="180,148 206,184 180,238 154,184" fill="#6d3a42" opacity="0.88" />
                <!-- 手持烈日手炮微光 -->
                <path d="M112 212 L88 265 L122 288 L142 246 Z" fill="#3a3f48" />
                <path d="M74 226 L138 194 L148 210 L96 244 Z" fill="#f3efe4" stroke="#f3cf71" stroke-width="1.8" />
                <circle cx="88" cy="224" r="22" fill="#f5a255" opacity="0.28" />
                <!-- 双腿与长靴 -->
                <path d="M148 284 L176 284 L168 548 L138 548 L132 410 Z" fill="#383e47" />
                <path d="M184 284 L212 284 L228 410 L222 548 L192 548 Z" fill="#464d58" />
                <path d="M140 370 H174 M186 370 H220" stroke="#e4dfd2" stroke-width="4" />
            </svg>
        </div>

        <!-- 角色脚下紫色发光称号铭牌 -->
        <div class="char-titleplate char-ui-layer">
            <span>✧</span>
            <strong>虚诞战士</strong>
            <span>✧</span>
        </div>

        <!-- 左侧栏：超大烈日菱形 + 5 格主装备 + 勇士反制三徽标 -->
        <section class="char-col char-col--left char-ui-layer" aria-label="分支职业、武器、机灵与神器">
            <div class="char-subclass-wrap">
                <DestinySlotTile
                    shape="diamond"
                    rarity="solar"
                    size="calc(var(--d-tile-size) * 1.06)"
                    label="检视烈日枪手 3.0 分支职业"
                    @click="openSolarInspect"
                    @contextmenu.prevent="openSolarInspect"
                >
                    <div class="char-solar-svg" v-html="SOLAR_EMBLEM_SVG"></div>
                </DestinySlotTile>

                <button
                    type="button"
                    class="char-sub-orb"
                    aria-label="查看烈日分支技能"
                    @click="openSolarInspect"
                >
                    ✧
                </button>
            </div>

            <div class="char-rail">
                <div v-for="slot in [0, 1, 2, 3, 4]" :key="slot" class="char-rail-row">
                    <DestinySlotTile
                        :rarity="equippedItems[slot]?.rarity || 'legendary'"
                        :masterwork="equippedItems[slot]?.masterwork"
                        :tier="equippedItems[slot]?.tier || 0"
                        watermark="✣"
                        :element-glyph="equippedItems[slot]?.elementGlyph"
                        :ammo-glyph="equippedItems[slot]?.ammoGlyph"
                        :locked="equippedItems[slot]?.locked"
                        :selected="flyoutSlot === slot"
                        :label="`${SLOT_TYPES[slot]}：${equippedItems[slot]?.name}`"
                        @pointerenter="openFlyout(slot, $event)"
                        @pointerleave="scheduleFlyoutClose"
                        @focus="openFlyout(slot, $event)"
                        @click="openFlyout(slot, $event)"
                        @contextmenu.prevent="openEquipmentInspect(slot, state.equipped[slot])"
                    >
                        <div
                            class="demo-tile-art"
                            :style="{ filter: `hue-rotate(${equippedItems[slot]?.hue || 0}deg)` }"
                            v-html="equippedItems[slot]?.iconSvg"
                        ></div>
                    </DestinySlotTile>

                    <!-- 9.7.0.7 实机武器旁勇士反制三徽标 -->
                    <button
                        v-if="slot < 3"
                        type="button"
                        class="char-champion-badge"
                        :class="{ 'is-active': counterSources(slot).length > 0 }"
                        :style="{
                            '--champ-color': CHAMPION_COUNTERS[slot].color,
                            '--champ-bg': CHAMPION_COUNTERS[slot].bg,
                        }"
                        :aria-label="CHAMPION_COUNTERS[slot].name"
                        @pointerenter="
                            showBrief(
                                CHAMPION_COUNTERS[slot].name,
                                (counterSources(slot).length
                                    ? '当前激活来源：' + counterSources(slot).join(' / ') + '\n'
                                    : '当前配装未激活对应反制。\n') + CHAMPION_COUNTERS[slot].rule,
                                $event,
                                'right',
                            )
                        "
                        @pointerleave="briefInfo = null"
                        @click="
                            showBrief(
                                CHAMPION_COUNTERS[slot].name,
                                (counterSources(slot).length
                                    ? '当前激活来源：' + counterSources(slot).join(' / ') + '\n'
                                    : '当前配装未激活对应反制。\n') + CHAMPION_COUNTERS[slot].rule,
                                $event,
                                'right',
                            )
                        "
                    >
                        <span v-html="CHAMPION_COUNTERS[slot].svg"></span>
                    </button>
                </div>
            </div>
        </section>

        <!-- 右侧栏：能量重心 + 守护者等级圆章 + 常驻新版六维属性 + 5 件护甲 -->
        <section class="char-col char-col--right char-ui-layer" aria-label="角色属性与护甲">
            <div class="char-power-box">
                <span class="d-eyebrow">能量</span>
                <div class="char-power-num d-tabular">
                    <i>✧</i>
                    <strong>{{ totalPower }}</strong>
                </div>
            </div>

            <div class="char-stats-col">
                <button
                    type="button"
                    class="char-rank-circle"
                    aria-label="守护者等级 3：新秀"
                    @pointerenter="showBrief('等级 3 · 新秀', '守护者阶级 3 / 11\n完成旅程目标以解锁更多配装槽位与荣誉徽记。', $event, 'left')"
                    @pointerleave="briefInfo = null"
                    @click="showBrief('等级 3 · 新秀', '守护者阶级 3 / 11\n完成旅程目标以解锁更多配装槽位与荣誉徽记。', $event, 'left')"
                >
                    3
                </button>

                <div class="char-stats-list">
                    <button
                        v-for="(val, idx) in sixStats"
                        :key="STAT_NAMES[idx]"
                        type="button"
                        class="char-stat-btn d-tabular"
                        :class="{ 'is-high': val >= 100 }"
                        :aria-label="`${STAT_NAMES[idx]} ${val}`"
                        @pointerenter="showBrief(`${STAT_NAMES[idx]} · ${val}`, statBriefBody(idx, val), $event, 'left')"
                        @pointerleave="briefInfo = null"
                        @click="showBrief(`${STAT_NAMES[idx]} · ${val}`, statBriefBody(idx, val), $event, 'left')"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path :d="STAT_PATHS[idx]" />
                        </svg>
                        <span>{{ val }}</span>
                    </button>
                </div>
            </div>

            <div class="char-rail">
                <div v-for="slot in [5, 6, 7, 8, 9]" :key="slot" class="char-rail-row">
                    <DestinySlotTile
                        :rarity="equippedItems[slot]?.rarity || 'legendary'"
                        :masterwork="equippedItems[slot]?.masterwork"
                        :tier="equippedItems[slot]?.tier || 0"
                        watermark="✣"
                        :locked="equippedItems[slot]?.locked"
                        :selected="flyoutSlot === slot"
                        :label="`${SLOT_TYPES[slot]}：${equippedItems[slot]?.name}`"
                        @pointerenter="openFlyout(slot, $event)"
                        @pointerleave="scheduleFlyoutClose"
                        @focus="openFlyout(slot, $event)"
                        @click="openFlyout(slot, $event)"
                        @contextmenu.prevent="openEquipmentInspect(slot, state.equipped[slot])"
                    >
                        <div
                            class="demo-tile-art"
                            :style="{ filter: `hue-rotate(${equippedItems[slot]?.hue || 0}deg)` }"
                            v-html="equippedItems[slot]?.iconSvg"
                        ></div>
                    </DestinySlotTile>
                </div>
            </div>
        </section>

        <!-- 左右边缘抽屉触发器与底部下翻提示 -->
        <button type="button" class="char-edge char-edge--left" aria-label="打开快捷配装" @click="openDrawer('loadouts')">
            ‹
        </button>
        <button
            type="button"
            class="char-edge char-edge--right"
            aria-label="打开外观与模组"
            @click="openDrawer('appearance')"
        >
            ›
        </button>
        <button type="button" class="char-down-btn" aria-label="打开外观染色副屏" @click="openDrawer('appearance')">
            <span>⌄</span>
            <kbd>S</kbd>
        </button>

        <!-- 轻量信息浮层（勇士反制 / 六维属性） -->
        <aside
            v-if="briefInfo"
            class="char-brief-pop"
            :style="{ left: `${briefInfo.x}px`, top: `${briefInfo.y}px` }"
        >
            <strong>{{ briefInfo.title }}</strong>
            <p>{{ briefInfo.body }}</p>
        </aside>

        <!-- 双侧防遮挡 3×3 备选背包 + 实机高密度 Tooltip -->
        <DestinyFlyoutPanel
            :open="flyoutSlot !== null"
            :anchor-el="flyoutAnchor"
            :side="flyoutSlot !== null && flyoutSlot < 5 ? 'left' : 'right'"
            @pointerenter="cancelFlyoutClose"
            @pointerleave="scheduleFlyoutClose"
        >
            <template #grid>
                <div class="bag-head">
                    <span>{{ SLOT_TYPES[flyoutSlot] }}</span>
                    <small>{{ flyoutBagItems.length }} / 9</small>
                </div>
                <div class="bag-grid">
                    <template v-for="idx in 9" :key="idx">
                        <DestinySlotTile
                            v-if="flyoutBagItems[idx - 1]"
                            size="100%"
                            :rarity="flyoutBagItems[idx - 1].rarity"
                            :masterwork="flyoutBagItems[idx - 1].masterwork"
                            :tier="flyoutBagItems[idx - 1].tier"
                            watermark="✣"
                            :element-glyph="flyoutBagItems[idx - 1].elementGlyph"
                            :ammo-glyph="flyoutBagItems[idx - 1].ammoGlyph"
                            :locked="flyoutBagItems[idx - 1].locked"
                            :selected="flyoutSelectedId === flyoutBagItems[idx - 1].id"
                            :label="flyoutBagItems[idx - 1].name"
                            @pointerenter="flyoutSelectedId = flyoutBagItems[idx - 1].id"
                            @click="equipItem(flyoutSlot, flyoutBagItems[idx - 1].id)"
                            @contextmenu.prevent="openEquipmentInspect(flyoutSlot, flyoutBagItems[idx - 1].id)"
                        >
                            <div
                                class="demo-tile-art"
                                :style="{ filter: `hue-rotate(${flyoutBagItems[idx - 1].hue}deg)` }"
                                v-html="flyoutBagItems[idx - 1].iconSvg"
                            ></div>
                        </DestinySlotTile>
                        <div v-else class="bag-empty"></div>
                    </template>
                </div>
            </template>

            <template #detail>
                <DestinyCard
                    v-if="flyoutItem"
                    :title="flyoutItem.name"
                    :subtitle="`${flyoutItem.quality} | 阶层 ${flyoutItem.tier} · ${flyoutItem.type}${flyoutItem.locked ? ' ◆' : ''}`"
                    :rarity="flyoutItem.rarity"
                    closable
                    @close="closeFlyout"
                >
                    <div class="tip-power-row">
                        <span class="tip-power-val d-tabular">
                            <i>{{ flyoutItem.elementGlyph || "✧" }}</i>
                            {{ flyoutItem.power }}
                            <small>能量</small>
                        </span>
                        <span v-if="flyoutItem.ammo" class="tip-ammo-pill">{{ flyoutItem.ammo }}</span>
                    </div>

                    <div v-if="flyoutSlot < 3" class="tip-tracker">
                        <span>◈ 已击败敌人</span>
                        <strong class="d-tabular">{{ flyoutItem.kills.toLocaleString() }}</strong>
                    </div>

                    <div v-if="flyoutSlot >= 5" class="tip-energy">
                        <div class="tip-energy-head">
                            <span>护甲能量</span>
                            <strong class="d-tabular">10 / 10</strong>
                        </div>
                        <div class="tip-energy-cells">
                            <i v-for="n in 10" :key="n"></i>
                        </div>
                    </div>

                    <div v-if="flyoutItem.stats.length" class="tip-stats">
                        <DestinyStatBar
                            v-for="(val, i) in flyoutItem.stats"
                            :key="i"
                            :label="flyoutSlot < 3 ? WEAPON_STAT_NAMES[i] : STAT_NAMES[i]"
                            :value="val"
                            :compare-value="
                                compareMode && flyoutEquippedItem && flyoutEquippedItem.id !== flyoutItem.id
                                    ? flyoutEquippedItem.stats[i]
                                    : null
                            "
                        />
                        <div v-if="flyoutSlot >= 5" class="tip-armor-sum">
                            <span>属性总计</span>
                            <strong class="d-tabular">
                                {{ flyoutItem.stats.reduce((a, b) => a + b, 0) }}
                            </strong>
                        </div>
                    </div>

                    <div v-if="flyoutSlot < 3" class="tip-numbers">
                        <span>每分钟发射数 <b class="d-tabular">{{ flyoutItem.rpm }}</b></span>
                        <span>弹匣 <b class="d-tabular">{{ flyoutItem.mag }}</b></span>
                    </div>

                    <div class="tip-trait">
                        <strong>{{ flyoutItem.trait }}</strong>
                        <p>{{ showMoreInfo ? flyoutItem.description : flyoutItem.description.slice(0, 44) + "..." }}</p>
                    </div>

                    <div class="tip-perk-dots">
                        <span
                            v-for="(glyph, idx) in ETCHED_GLYPHS.slice(0, 5)"
                            :key="idx"
                            class="tip-perk-dot"
                            v-html="glyph"
                        ></span>
                    </div>

                    <p class="tip-flavor">{{ flyoutItem.flavor }}</p>

                    <div class="tip-actions">
                        <DestinyButton size="sm" variant="invert" :active="showMoreInfo" @click="showMoreInfo = !showMoreInfo">
                            更多信息
                        </DestinyButton>
                        <DestinyButton size="sm" variant="invert" kbd="Q" :active="compareMode" @click="compareMode = !compareMode">
                            比较
                        </DestinyButton>
                        <DestinyButton size="sm" variant="invert" @click="toggleLock(flyoutSlot, flyoutItem.id)">
                            {{ flyoutItem.locked ? "解锁" : "锁定" }}
                        </DestinyButton>
                        <DestinyButton
                            size="sm"
                            variant="exotic"
                            @click="openEquipmentInspect(flyoutSlot, flyoutItem.id)"
                        >
                            检视详情
                        </DestinyButton>
                        <DestinyButton
                            size="sm"
                            variant="danger"
                            :hold-duration="950"
                            @hold-complete="dismantleItem(flyoutSlot, flyoutItem.id)"
                        >
                            按住拆解
                        </DestinyButton>
                    </div>

                    <template #footer>
                        <span><kbd>左键</kbd> 装备　<kbd>右键</kbd> 检视　<kbd>Shift</kbd> 锁定　<kbd>Q</kbd> 比较</span>
                    </template>
                </DestinyCard>
            </template>
        </DestinyFlyoutPanel>

        <!-- 左侧快捷配装抽屉 -->
        <DestinyDrawer
            :open="activeDrawer === 'loadouts'"
            side="left"
            eyebrow="LOADOUTS"
            title="快捷配装"
            @close="activeDrawer = ''"
        >
            <div class="drawer-stack">
                <DestinyButton
                    v-for="(preset, idx) in PRESET_LOADOUTS"
                    :key="preset.name"
                    variant="invert"
                    block
                    :active="state.preset === idx"
                    @click="applyPreset(idx)"
                >
                    <span class="swatch-diamond" :style="{ backgroundColor: preset.color }"></span>
                    <span class="drawer-opt-copy">
                        <b>{{ preset.name }}</b>
                        <small>{{ preset.subtitle }}</small>
                    </span>
                </DestinyButton>
            </div>
        </DestinyDrawer>

        <!-- 右侧外观染色与模组总览抽屉 -->
        <DestinyDrawer
            :open="activeDrawer === 'appearance'"
            side="right"
            eyebrow="APPEARANCE & MODS"
            title="外观染色与模组"
            @close="activeDrawer = ''"
        >
            <div class="drawer-stack">
                <DestinyButton
                    v-for="pal in THEME_PALETTES"
                    :key="pal.key"
                    variant="invert"
                    block
                    :active="currentTheme === pal.key"
                    @click="emit('update:theme', pal.key)"
                >
                    <span class="swatch-diamond" :style="{ backgroundColor: pal.color }"></span>
                    <span>{{ pal.name }}</span>
                </DestinyButton>
            </div>

            <div class="d-rule-title">护甲与特性总览</div>
            <div class="drawer-mods">
                <div v-for="slot in [5, 6, 7, 8, 9]" :key="slot" class="drawer-mod-line">
                    <span>{{ equippedItems[slot]?.name }}</span>
                    <small>{{ equippedItems[slot]?.trait }}</small>
                </div>
            </div>
        </DestinyDrawer>

        <!-- 全屏双模态深度检视页：装备检视 -->
        <DestinyModalStage
            :open="inspectView?.type === 'equipment'"
            tone="equipment"
            :eyebrow="`装备检视 / ${inspectedItem?.type || ''}`"
            :title="inspectedItem?.name || ''"
            :subtitle="`${inspectedItem?.quality || ''} · 阶层 ${inspectedItem?.tier || 1} · ${inspectedItem?.trait || ''}`"
            :sidebar-open="loreOpen"
            sidebar-eyebrow="EXOTIC LORE / 异域传记"
            :sidebar-title="inspectedItem?.name || ''"
            @close="closeInspect"
            @close-sidebar="loreOpen = false"
        >
            <template #header-actions>
                <DestinyButton
                    v-if="inspectedItem?.quality === '异域'"
                    variant="exotic"
                    kbd="E"
                    :active="loreOpen"
                    @click="loreOpen = !loreOpen"
                >
                    显示传记
                </DestinyButton>
            </template>

            <div v-if="inspectedItem" class="inspect-grid">
                <div class="inspect-showcase">
                    <div class="inspect-ring-a"></div>
                    <div class="inspect-ring-b"></div>
                    <div
                        class="inspect-icon-big"
                        :style="{ filter: `hue-rotate(${inspectedItem.hue}deg)` }"
                        v-html="inspectedItem.iconSvg"
                    ></div>
                    <div class="inspect-caption">
                        <span class="d-eyebrow">{{
                            state.equipped[inspectedItem.slot] === inspectedItem.id ? "EQUIPPED" : "INVENTORY"
                        }}</span>
                        <strong>{{ inspectedItem.name }}</strong>
                        <p>{{ inspectedItem.flavor }}</p>
                    </div>
                </div>

                <div class="inspect-panel">
                    <div class="inspect-power-head">
                        <div>
                            <span class="d-eyebrow">能量等级</span>
                            <strong class="d-tabular">✧ {{ inspectedItem.power }}</strong>
                        </div>
                        <div class="inspect-tags">
                            <span v-if="inspectedItem.element">{{ inspectedItem.element }}</span>
                            <span v-if="inspectedItem.ammo">{{ inspectedItem.ammo }}</span>
                        </div>
                    </div>

                    <template v-if="inspectedItem.stats.length">
                        <div class="d-rule-title">核心属性（悬停下方特性实时预览差值）</div>
                        <div class="inspect-stats-box">
                            <DestinyStatBar
                                v-for="(val, i) in inspectedItem.stats"
                                :key="i"
                                :label="inspectedItem.slot < 3 ? WEAPON_STAT_NAMES[i] : STAT_NAMES[i]"
                                :value="inspectedPreviewStats ? inspectedPreviewStats[i] : val"
                                :compare-value="inspectedPreviewStats ? val : null"
                            />
                        </div>
                    </template>

                    <template v-if="inspectedItem.slot !== 3 && inspectedItem.slot !== 4">
                        <div class="d-rule-title">武器特性矩阵（点击节点即时改装）</div>
                        <DestinyNodeMatrix
                            :columns="WEAPON_PERK_COLUMNS"
                            :model-value="getMod(inspectedItem.slot, inspectedItem.id).perks"
                            mode="columns"
                            shape="circle"
                            tone="arc"
                            @update:model-value="updateInspectPerks"
                            @preview="onPerkPreview"
                            @preview-end="previewPerks = null"
                        />

                        <div class="d-rule-title">改装插槽与外观着色</div>
                        <DestinyNodeMatrix
                            :columns="WEAPON_SOCKET_COLUMNS"
                            :model-value="getMod(inspectedItem.slot, inspectedItem.id).sockets"
                            mode="picker"
                            shape="square"
                            tone="neutral"
                            @update:model-value="updateInspectSockets"
                        />
                    </template>
                </div>
            </div>

            <template #sidebar>
                <p v-for="(para, idx) in ACE_LORE_PARAGRAPHS" :key="idx" class="lore-para">{{ para }}</p>
                <p class="lore-sign">—— 凯德-6，永远的前锋猎人</p>
            </template>
        </DestinyModalStage>

        <!-- 全屏双模态深度检视页：烈日枪手 3.0 分支职业 -->
        <DestinyModalStage
            :open="inspectView?.type === 'solar'"
            tone="solar"
            eyebrow="HUNTER / 光能分支职业"
            title="烈日枪手"
            subtitle="以烈日之光凝聚燃烧的黄金枪与飞刀"
            @close="closeInspect"
        >
            <template #title-extra>
                <sup class="solar-ver">3.0</sup>
            </template>

            <div class="solar-grid">
                <div class="solar-left">
                    <div class="solar-hero-diamond">
                        <div v-html="SOLAR_EMBLEM_SVG"></div>
                    </div>
                    <div class="d-rule-title">实时角色六维属性</div>
                    <div class="solar-stats">
                        <DestinyStatBar
                            v-for="(val, i) in sixStats"
                            :key="STAT_NAMES[i]"
                            :label="STAT_NAMES[i]"
                            :value="val"
                            :max="200"
                            accent-color="#f2a45b"
                        />
                    </div>
                </div>

                <div class="solar-center">
                    <div v-for="(grp, gIdx) in SOLAR_GROUPS" :key="grp.key" class="solar-group">
                        <div class="d-rule-title">{{ grp.title }}</div>
                        <DestinyNodeMatrix
                            :columns="grp.columns"
                            :model-value="
                                state.solarSkills.slice(
                                    gIdx === 0 ? 0 : gIdx === 1 ? 4 : 6,
                                    gIdx === 0 ? 4 : gIdx === 1 ? 6 : 11,
                                )
                            "
                            mode="picker"
                            :shape="gIdx === 0 ? 'square' : 'diamond'"
                            tone="solar"
                            @update:model-value="updateSolarGroup(gIdx === 0 ? 0 : gIdx === 1 ? 4 : 6, $event)"
                            @preview="
                                activeSolarDesc = {
                                    title: $event.option?.label || '枪手',
                                    desc: $event.option?.desc || '',
                                }
                            "
                        />
                    </div>
                </div>

                <aside class="solar-right">
                    <DestinyCard
                        :title="activeSolarDesc.title"
                        subtitle="烈日分支 · 实时效果说明"
                        rarity="solar"
                    >
                        <div class="solar-card-art">
                            <div v-html="SOLAR_EMBLEM_SVG"></div>
                        </div>
                        <p class="solar-card-desc">{{ activeSolarDesc.desc }}</p>
                    </DestinyCard>
                </aside>
            </div>
        </DestinyModalStage>
    </div>
</template>

<style scoped>
.char-stage {
    position: relative;
    width: 100%;
    height: calc(100svh - var(--d-banner-h) - var(--d-footer-h));
    min-height: 540px;
    overflow: hidden;
}

.char-class-marker {
    position: absolute;
    left: 5%;
    top: 5%;
    display: grid;
    gap: 2px;
    pointer-events: none;
}

.char-class-marker strong {
    font-size: clamp(22px, 2.2vw, 34px);
    color: rgba(242, 242, 236, 0.85);
}

.char-class-marker small {
    font-size: 11px;
    color: var(--d-text-muted);
    letter-spacing: 0.12em;
}

.char-hero-layer {
    position: absolute;
    inset: 2% 0 0;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    pointer-events: none;
    transform: translate3d(var(--d-mid-x, 0px), var(--d-mid-y, 0px), 0);
    will-change: transform;
}

.char-ui-layer {
    transform: translate3d(var(--d-ui-x, 0px), var(--d-ui-y, 0px), 0);
    will-change: transform;
}

.char-titleplate {
    position: absolute;
    left: 50%;
    top: 78%;
    margin-left: -130px;
    width: 260px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 5px 18px;
    background: linear-gradient(90deg, transparent, rgba(114, 84, 140, 0.72) 22%, rgba(114, 84, 140, 0.72) 78%, transparent);
    border-block: 1px solid rgba(214, 182, 238, 0.45);
    font-size: clamp(13px, 1.25vw, 18px);
    letter-spacing: 0.18em;
    text-shadow: 0 0 8px rgba(226, 204, 255, 0.65);
    pointer-events: none;
}

.char-titleplate strong {
    font-weight: 400;
}

.char-col {
    position: absolute;
    top: 10%;
    z-index: var(--d-z-ui);
    width: var(--d-tile-size);
}

.char-col--left {
    left: 25%;
}

.char-col--right {
    right: 25%;
    top: 22%;
}

.char-subclass-wrap {
    position: relative;
    height: calc(var(--d-tile-size) * 1.56);
    display: grid;
    place-items: start center;
    padding-top: 8px;
}

.char-solar-svg {
    width: 88%;
    height: 88%;
}

.char-sub-orb {
    position: absolute;
    left: calc(100% + 24px);
    top: 16%;
    width: calc(var(--d-tile-size) * 0.42);
    height: calc(var(--d-tile-size) * 0.42);
    border-radius: 50%;
    border: 1px solid rgba(246, 224, 180, 0.72);
    background: rgba(45, 48, 56, 0.85);
    color: #ffe2ac;
    display: grid;
    place-items: center;
    transition:
        background-color 120ms ease,
        color 120ms ease;
}

.char-sub-orb:hover {
    background: var(--d-bg-invert);
    color: var(--d-text-invert);
}

.char-rail {
    display: grid;
    gap: clamp(5px, 0.75vh, 9px);
}

.char-rail-row {
    position: relative;
}

/* 9.7.0.7 实机勇士反制三徽标 */
.char-champion-badge {
    position: absolute;
    top: 50%;
    left: calc(100% + 12px);
    transform: translateY(-50%);
    width: calc(var(--d-tile-size) * 0.42);
    height: calc(var(--d-tile-size) * 0.42);
    display: grid;
    place-items: center;
    padding: 5px;
    border: 1px solid rgba(255, 255, 255, 0.22);
    background: rgba(24, 29, 36, 0.78);
    color: rgba(160, 168, 174, 0.72);
    clip-path: polygon(50% 0, 100% 24%, 100% 76%, 50% 100%, 0 76%, 0 24%);
    transition:
        transform 120ms ease,
        background-color 120ms ease,
        color 120ms ease;
}

.char-champion-badge.is-active {
    background: var(--champ-bg);
    color: var(--champ-color);
    box-shadow: inset 0 0 0 1px var(--champ-color);
}

.char-champion-badge:hover {
    transform: translateY(-50%) scale(1.14);
    background: var(--d-bg-invert);
    color: var(--d-text-invert);
}

.char-champion-badge :deep(svg) {
    width: 100%;
    height: 100%;
}

/* 右侧能量重心与常驻新版六维属性 */
.char-power-box {
    position: absolute;
    right: calc(100% + 18px);
    top: -12px;
    text-align: right;
    color: var(--d-accent);
    white-space: nowrap;
}

.char-power-num {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 4px;
    line-height: 0.96;
}

.char-power-num i {
    font-style: normal;
    font-size: clamp(20px, 2vw, 34px);
}

.char-power-num strong {
    font-size: clamp(34px, 3.6vw, 62px);
    font-weight: 400;
    letter-spacing: -0.05em;
}

.char-stats-col {
    position: absolute;
    right: calc(100% + 18px);
    top: calc(var(--d-tile-size) * 1.15);
    display: grid;
    justify-items: end;
    gap: 12px;
}

.char-rank-circle {
    width: calc(var(--d-tile-size) * 0.56);
    height: calc(var(--d-tile-size) * 0.56);
    border-radius: 50%;
    border: 1.5px solid rgba(242, 242, 234, 0.85);
    outline: 1px solid rgba(242, 242, 234, 0.35);
    outline-offset: 3px;
    background: rgba(34, 39, 46, 0.82);
    font-size: clamp(16px, 1.5vw, 24px);
    font-weight: 400;
    display: grid;
    place-items: center;
}

.char-rank-circle:hover {
    background: var(--d-bg-invert);
    color: var(--d-text-invert);
}

.char-stats-list {
    display: grid;
    gap: clamp(4px, 0.65vh, 8px);
    padding: 10px 0;
    border-block: 1px solid var(--d-hairline);
}

.char-stat-btn {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 7px;
    padding: 2px 6px;
    font-size: clamp(14px, 1.2vw, 19px);
    color: rgba(232, 234, 230, 0.9);
}

.char-stat-btn svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
}

.char-stat-btn.is-high {
    color: var(--d-accent);
    text-shadow: 0 0 8px rgba(243, 207, 113, 0.42);
}

.char-stat-btn:hover {
    background: var(--d-bg-invert);
    color: var(--d-text-invert);
    text-shadow: none;
}

/* 边缘抽屉触发器 */
.char-edge {
    position: absolute;
    top: 46%;
    z-index: var(--d-z-ui);
    width: 26px;
    height: 64px;
    border: 1px solid var(--d-hairline);
    background: rgba(26, 31, 38, 0.68);
    font-size: 24px;
    color: var(--d-text-muted);
    transition:
        background-color 120ms ease,
        color 120ms ease;
}

.char-edge--left {
    left: 0;
    border-left: 0;
}

.char-edge--right {
    right: 0;
    border-right: 0;
}

.char-edge:hover,
.char-down-btn:hover {
    background: var(--d-bg-invert);
    color: var(--d-text-invert);
}

.char-down-btn {
    position: absolute;
    left: 50%;
    bottom: 12px;
    transform: translateX(-50%);
    z-index: var(--d-z-ui);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 12px;
    color: var(--d-text-muted);
}

.char-down-btn span {
    font-size: 22px;
    line-height: 1;
}

/* 轻量浮层 */
.char-brief-pop {
    position: absolute;
    z-index: var(--d-z-flyout);
    width: 252px;
    padding: 12px 14px;
    background: rgba(16, 20, 26, 0.95);
    border-top: 2px solid #f0efe7;
    border-inline: 1px solid var(--d-hairline);
    border-bottom: 1px solid var(--d-hairline);
    box-shadow: 0 12px 26px rgba(0, 0, 0, 0.55);
    backdrop-filter: blur(10px);
    pointer-events: none;
}

.char-brief-pop strong {
    display: block;
    font-size: 15px;
    font-weight: 500;
    margin-bottom: 6px;
}

.char-brief-pop p {
    margin: 0;
    font-size: 12px;
    line-height: 1.55;
    color: var(--d-text-muted);
    white-space: pre-line;
}

/* 3×3 备选背包内部 */
.bag-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 2px 2px 8px 8px;
    margin-bottom: 6px;
    border-left: 2px solid #ecebe2;
    font-size: 11px;
    letter-spacing: 0.14em;
    color: var(--d-text);
}

.bag-head small {
    color: var(--d-text-dim);
}

.bag-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 5px;
}

.bag-empty {
    aspect-ratio: 1;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(16, 20, 25, 0.52);
}

/* 高密度 Tooltip 内部 */
.tip-power-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 8px;
}

.tip-power-val {
    display: inline-flex;
    align-items: baseline;
    gap: 4px;
    font-size: 28px;
    font-weight: 500;
    color: var(--d-accent);
    line-height: 1;
}

.tip-power-val i {
    font-style: normal;
    font-size: 18px;
}

.tip-power-val small {
    font-size: 11px;
    font-weight: 400;
    color: var(--d-text-muted);
}

.tip-ammo-pill {
    padding: 3px 10px;
    border-radius: 999px;
    border: 1px solid var(--d-hairline);
    background: rgba(12, 16, 20, 0.84);
    font-size: 11px;
    color: var(--d-text);
}

.tip-tracker {
    display: flex;
    justify-content: space-between;
    padding: 6px 0;
    margin-bottom: 8px;
    border-block: 1px solid var(--d-hairline);
    font-size: 11px;
    color: var(--d-text-muted);
}

.tip-energy {
    padding: 6px 0 8px;
    margin-bottom: 8px;
    border-block: 1px solid var(--d-hairline);
}

.tip-energy-head {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: var(--d-text-muted);
    margin-bottom: 5px;
}

.tip-energy-cells {
    display: grid;
    grid-template-columns: repeat(10, 1fr);
    gap: 3px;
}

.tip-energy-cells i {
    height: 5px;
    background: #c5addb;
}

.tip-stats {
    display: grid;
    gap: 6px;
    margin-bottom: 10px;
}

.tip-armor-sum {
    display: flex;
    justify-content: space-between;
    padding-top: 6px;
    margin-top: 2px;
    border-top: 1px solid var(--d-hairline);
    font-size: 12px;
}

.tip-numbers {
    display: flex;
    gap: 24px;
    padding: 7px 0;
    margin-bottom: 8px;
    border-block: 1px solid var(--d-hairline);
    font-size: 11px;
    color: var(--d-text-muted);
}

.tip-numbers b {
    display: block;
    margin-top: 2px;
    font-size: 15px;
    font-weight: 500;
    color: var(--d-text);
}

.tip-trait strong {
    display: block;
    font-size: 12px;
    font-weight: 500;
    color: var(--d-text);
}

.tip-trait p {
    margin: 4px 0 8px;
    font-size: 11px;
    line-height: 1.5;
    color: var(--d-text-muted);
}

.tip-perk-dots {
    display: flex;
    gap: 7px;
    margin-bottom: 8px;
}

.tip-perk-dot {
    width: 26px;
    height: 26px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    border: 1px solid rgba(200, 214, 224, 0.7);
    background: rgba(34, 62, 86, 0.85);
    color: #ecf3f8;
}

.tip-perk-dot :deep(svg) {
    width: 15px;
    height: 15px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
}

.tip-flavor {
    margin: 0 0 10px;
    padding-top: 8px;
    border-top: 1px solid var(--d-hairline);
    font-size: 11px;
    font-style: italic;
    color: var(--d-text-dim);
}

.tip-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

/* 抽屉内部 */
.drawer-stack {
    display: grid;
    gap: 8px;
}

.swatch-diamond {
    width: 13px;
    height: 13px;
    flex: none;
    transform: rotate(45deg);
    border: 1px solid rgba(255, 255, 255, 0.65);
}

.drawer-opt-copy {
    display: grid;
    text-align: left;
}

.drawer-opt-copy b {
    font-size: 13px;
    font-weight: 500;
}

.drawer-opt-copy small {
    font-size: 11px;
    opacity: 0.72;
}

.drawer-mods {
    display: grid;
    gap: 6px;
}

.drawer-mod-line {
    display: flex;
    justify-content: space-between;
    padding: 6px 0;
    border-bottom: 1px solid var(--d-hairline);
    font-size: 12px;
}

.drawer-mod-line small {
    color: var(--d-text-dim);
}

/* 装备检视页 */
.inspect-grid {
    display: grid;
    grid-template-columns: 42% 1fr;
    gap: 5%;
    align-items: center;
}

.inspect-showcase {
    position: relative;
    min-height: 430px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.inspect-ring-a,
.inspect-ring-b {
    position: absolute;
    border-radius: 50%;
    border: 1px solid rgba(220, 232, 238, 0.14);
    pointer-events: none;
}

.inspect-ring-a {
    width: min(82%, 380px);
    aspect-ratio: 1;
}

.inspect-ring-b {
    width: min(64%, 300px);
    aspect-ratio: 1;
    transform: rotateX(68deg) rotate(-25deg);
}

.inspect-icon-big {
    position: relative;
    width: min(64%, 250px);
    aspect-ratio: 1;
    transform: rotate(-8deg);
    filter: drop-shadow(0 24px 32px rgba(0, 0, 0, 0.55));
}

.inspect-icon-big :deep(svg) {
    width: 100%;
    height: 100%;
}

.inspect-caption {
    position: absolute;
    left: 0;
    bottom: 0;
}

.inspect-caption strong {
    display: block;
    margin-top: 4px;
    font-size: 16px;
    font-weight: 400;
}

.inspect-caption p {
    margin: 4px 0 0;
    font-size: 12px;
    font-style: italic;
    color: var(--d-text-muted);
}

.inspect-power-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 12px;
}

.inspect-power-head strong {
    font-size: 36px;
    font-weight: 400;
    color: var(--d-accent);
}

.inspect-tags {
    display: flex;
    gap: 8px;
}

.inspect-tags span {
    padding: 3px 10px;
    border: 1px solid var(--d-hairline);
    font-size: 11px;
    color: var(--d-text-muted);
}

.inspect-stats-box {
    display: grid;
    gap: 7px;
    margin-bottom: 16px;
}

.lore-para {
    margin: 0 0 16px;
    font-size: 14px;
    line-height: 1.9;
}

.lore-sign {
    text-align: right;
    color: var(--d-accent);
    margin-top: 24px;
}

/* 烈日枪手 3.0 检视页 */
.solar-ver {
    font-size: 0.42em;
    color: #f4ad62;
    margin-left: 6px;
}

.solar-grid {
    display: grid;
    grid-template-columns: 28% 42% 26%;
    gap: 2%;
    align-items: start;
}

.solar-hero-diamond {
    width: 156px;
    height: 156px;
    margin: 26px auto 44px;
    display: grid;
    place-items: center;
    transform: rotate(45deg);
    border: 1.5px solid #f5b978;
    background: linear-gradient(135deg, #df7a36, #9d3c20);
    box-shadow:
        0 0 56px rgba(250, 128, 48, 0.36),
        inset 0 0 0 7px #8f3d21,
        inset 0 0 0 8px #fbbd7b;
}

.solar-hero-diamond > div {
    width: 78%;
    height: 78%;
    transform: rotate(-45deg);
}

.solar-stats {
    display: grid;
    gap: 7px;
}

.solar-group {
    margin-bottom: 22px;
}

.solar-card-art {
    height: 140px;
    display: grid;
    place-items: center;
    margin-bottom: 14px;
    background: radial-gradient(circle, rgba(246, 172, 92, 0.55), rgba(140, 56, 32, 0.65) 55%, rgba(44, 24, 22, 0.9));
    border: 1px solid rgba(255, 210, 160, 0.28);
}

.solar-card-art > div {
    width: 82px;
    height: 82px;
}

.solar-card-desc {
    margin: 0;
    font-size: 13px;
    line-height: 1.75;
    color: var(--d-text-muted);
}

@media (max-width: 900px) {
    .char-col--left {
        left: 10%;
    }
    .char-col--right {
        right: 10%;
    }
    .inspect-grid,
    .solar-grid {
        grid-template-columns: 1fr;
    }
}
</style>
