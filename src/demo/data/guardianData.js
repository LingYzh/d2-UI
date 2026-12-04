/**
 * 《命运2》9.7.0.7 实机猎人演示数据与精致内联 SVG 图形库
 */

export const SLOT_TYPES = [
    "动能武器",
    "能量武器",
    "威能武器",
    "机灵",
    "神器",
    "头盔",
    "臂铠",
    "胸甲",
    "腿甲",
    "猎人披风",
];

export const STAT_NAMES = ["生命值", "近战", "手雷", "超能", "职业", "武器"];

export const WEAPON_STAT_NAMES = ["冲击力", "射程", "稳定性", "操控性", "装填速度"];

export const STAT_PATHS = [
    "M12 21S3 15 3 9c0-5 6-6 9-2 3-4 9-3 9 2 0 6-9 12-9 12Z",
    "m4 17 5-6 2-7 3 1-1 6 5-5 3 3-9 12H7Z",
    "m9 6 1-3h5l1 4 3 4-1 7-5 4-6-3-2-7Z M8 10h9 M9 14h8",
    "m12 2 2 7 7 3-7 2-2 8-2-8-7-2 7-3Z",
    "m3 6 9 6 9-6-9 12Z M5 3l7 5 7-5",
    "M2 9h18l2 3-7 1-2 6H9l1-6H3Z",
];

export const CHAMPION_COUNTERS = [
    {
        key: "barrier",
        name: "屏障勇士",
        color: "#6ad1c8",
        bg: "rgba(38, 92, 96, 0.72)",
        svg: '<svg viewBox="0 0 24 24"><polygon points="12,3 21,19 3,19" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="14" r="2.2" fill="currentColor"/></svg>',
        rule: "破除屏障护盾并阻止其生命值恢复。携带反屏障特性、焕光武器或神器模组即可反制。",
    },
    {
        key: "overload",
        name: "过载勇士",
        color: "#d992e8",
        bg: "rgba(96, 46, 114, 0.72)",
        svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="1.4"/></svg>',
        rule: "打断频繁技能释放并压制快速回血。可通过电弧震颤、冰影减速、虚空压制或过载模组晕眩。",
    },
    {
        key: "unstoppable",
        name: "势不可挡勇士",
        color: "#f29472",
        bg: "rgba(128, 52, 36, 0.72)",
        svg: '<svg viewBox="0 0 24 24"><rect x="4.5" y="4.5" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="9.5" y="9.5" width="5" height="5" fill="currentColor"/></svg>',
        rule: "穿透高额伤害减免并强制硬直。可通过烈日点燃、冰影碎裂、缚丝悬停或势不可挡模组晕眩。",
    },
];

export const SOLAR_EMBLEM_SVG = `
<svg viewBox="0 0 64 64" aria-hidden="true">
    <g fill="none" stroke="#ffdfa6" stroke-width="1.2" opacity="0.85">
        <circle cx="32" cy="32" r="24" stroke-dasharray="4 4"/>
        <path d="m32 2 3 10M62 32l-10 3M32 62l-3-10M2 32l10-3"/>
    </g>
    <path fill="#fff3d6" d="M34 7c1 12-8 15-5 24 4-2 7-7 8-12 7 7 14 16 10 25-3 8-9 13-17 13-11 0-19-8-17-20 1-6 5-12 9-17-1 8-1 13 3 16-1-12 10-18 9-29Zm-2 50c7-4 9-8 8-14-2 2-4 3-6 3 0-5-1-9-4-13 0 9-9 15 2 24Z"/>
</svg>
`;

export const SLOT_ICONS = [
    // 0: 手炮
    '<svg viewBox="0 0 64 64"><path d="M10 22h36l6 5-3 6H29l-4 15h-9l4-15H10z" fill="#e9e4d5" stroke="#181c22" stroke-width="2"/><rect x="18" y="25" width="12" height="5" fill="#d9a84e"/><path d="M46 22l6 2v4l-6 1" fill="#f6cf78"/></svg>',
    // 1: 脉冲步枪
    '<svg viewBox="0 0 64 64"><path d="M6 26h44l8 3v4l-14 2-6 10h-7l4-10H20l-6 8H8l3-9H6z" fill="#dbe3ec" stroke="#181c22" stroke-width="2"/><rect x="22" y="22" width="14" height="4" fill="#9a72c4"/></svg>',
    // 2: 威能机枪
    '<svg viewBox="0 0 64 64"><path d="M6 23h46l6 4v5H44l-3 12H25l2-12H13l-5 8H4z" fill="#d5dde2" stroke="#181c22" stroke-width="2"/><rect x="25" y="31" width="14" height="10" fill="#5aa2bf"/></svg>',
    // 3: 机灵外壳
    '<svg viewBox="0 0 64 64"><polygon points="32,6 42,22 58,32 42,42 32,58 22,42 6,32 22,22" fill="#e8e6dd" stroke="#1b2026" stroke-width="2"/><circle cx="32" cy="32" r="9" fill="#233240"/><circle cx="32" cy="32" r="4.5" fill="#82e1ff"/></svg>',
    // 4: 赛季神器
    '<svg viewBox="0 0 64 64"><g stroke="#f0dba2" stroke-width="1.4" fill="none"><circle cx="32" cy="32" r="22"/><circle cx="32" cy="32" r="15" stroke-dasharray="3 3"/><ellipse cx="32" cy="32" rx="28" ry="10" transform="rotate(-32 32 32)"/><path d="M32 6v52M6 32h52"/></g><circle cx="32" cy="32" r="5" fill="#f4d682"/></svg>',
    // 5: 头盔
    '<svg viewBox="0 0 64 64"><path d="M18 22c0-10 6-14 14-14s14 4 14 14v18l-14 12-14-12z" fill="#e8e5dc" stroke="#181c22" stroke-width="2"/><path d="M21 25h22l-3 8H24z" fill="#293542"/><path d="M24 28h16" stroke="#f3cf71" stroke-width="2"/></svg>',
    // 6: 臂铠
    '<svg viewBox="0 0 64 64"><path d="M18 14l14-4 14 8-4 28-10 8-12-8z" fill="#dcd9d0" stroke="#181c22" stroke-width="2"/><path d="M22 24h20M23 34h18" stroke="#6c587d" stroke-width="3"/></svg>',
    // 7: 胸甲
    '<svg viewBox="0 0 64 64"><path d="M16 12l10-4h12l10 4 4 18-8 24H20L12 30z" fill="#e2dfd6" stroke="#181c22" stroke-width="2"/><polygon points="32,18 40,28 32,42 24,28" fill="#8f4a44"/></svg>',
    // 8: 腿甲
    '<svg viewBox="0 0 64 64"><path d="M20 10h10v44h-8l-4-22zm14 0h10l2 22-4 22h-8z" fill="#dbd8cf" stroke="#181c22" stroke-width="2"/><rect x="20" y="24" width="10" height="5" fill="#705d82"/><rect x="34" y="24" width="10" height="5" fill="#705d82"/></svg>',
    // 9: 猎人披风
    '<svg viewBox="0 0 64 64"><path d="M22 10h20l8 16-6 28-12-8-12 8-6-28z" fill="#9c484a" stroke="#181c22" stroke-width="2"/><path d="M26 10l6 10 6-10" fill="#e9e4d8"/></svg>',
];

export const ETCHED_GLYPHS = [
    '<svg viewBox="0 0 24 24"><path d="M4 18l8-11 6-3-3 7-8 9Zm5-3 8 1 4-4"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="m4 15 8-11 8 11-8-4ZM6 19l6-4 6 4"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M9 7h7l4 7-3 6H8l-4-6Zm1 0 1-4h5v4M7 12h11"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 2v5m0 10v5M2 12h5m10 0h5M6 12a6 6 0 1 0 12 0 6 6 0 1 0-12 0Z"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M3 13 12 3l9 10-9 8Zm3 0h12m-6-7v12"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M4 5l8 4 8-4-3 7-5 2-5-2Zm3 10 5 3 5-3"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M3 9l9-5 9 5-9 6Zm2 4 7 4 7-4"/></svg>',
];

export const GEAR_NAMES = [
    ["黑桃 A", "驱逐引擎", "荒野玫瑰", "午夜契约", "失落回声"],
    ["暮色脉冲", "拒绝召唤", "赤潮", "黎明守望", "叛贼"],
    ["远岸回声", "风暴编年", "极夜挽歌", "终末之声"],
    ["张链外壳", "晨星外壳", "南十字外壳", "巡夜外壳"],
    ["好奇之器", "NPA斥力调节器", "废墟石板", "黄道星盘"],
    ["游隼面罩", "赤鸢面罩", "巡夜面罩", "荒原面罩"],
    ["游隼之握", "赤鸢之握", "巡夜之握", "荒原之握"],
    ["游隼战衣", "赤鸢战衣", "巡夜战衣", "荒原战衣"],
    ["游隼足迹", "赤鸢足迹", "巡夜足迹", "荒原足迹"],
    ["暮星披风", "赤鸢披风", "巡夜披风", "曙光披风"],
];

export const WEAPON_TYPES = ["手炮", "脉冲步枪", "机枪"];
export const WEAPON_BASE = [
    [84, 75, 50, 52, 48],
    [32, 68, 78, 64, 56],
    [44, 66, 61, 40, 50],
];
export const ARMOR_BASE = [
    [16, 20, 8, 6, 36, 22],
    [8, 22, 6, 4, 42, 24],
    [6, 19, 6, 5, 44, 24],
    [10, 18, 5, 5, 39, 24],
    [4, 20, 4, 4, 34, 22],
];

export const TRAITS = [
    "终有一死 · 异域固有框架",
    "适配三连发框架",
    "高冲击框架",
    "寻宝专家外壳",
    "赛季神器共鸣矩阵",
    "神射手调校",
    "斗士调校",
    "堡垒调校",
    "掷弹手调校",
    "职业专家调校",
];

export const TRAIT_DESC = [
    "击败目标后重新装填，装入数发高伤害「终有一死」强化弹药；瞄准时保持雷达可见，精密击杀引发烈日萤火虫爆炸。",
    "均衡的三连发脉冲机匣，中距离持续交战手感极佳。",
    "缓慢而沉重的持续压制火力，精准命中时稳定性提升。",
    "追踪高价值目标并提升经验与微光获取效率。",
    "连接本赛季的勇士反制与元素联动模组，解锁额外战术特权。",
    "优先放大武器与职业冷却循环的轻量化陶瓷护甲。",
    "平衡近战输出与护盾回复节奏的战术组件。",
    "强化生命值与抗退缩表现的前线装甲。",
    "缩短手雷冷却并提升爆发循环的机动组件。",
    "承载守护者归途印记的标志性职业披风。",
];

export const PRESET_LOADOUTS = [
    { name: "01 · 烈日牛仔 · 枪手", theme: "twilight", color: "#8c6d8e", subtitle: "黑桃 A + 暮色脉冲" },
    { name: "02 · 驱逐引擎 · 破盾", theme: "solar", color: "#c27848", subtitle: "驱逐引擎 + 拒绝召唤" },
    { name: "03 · 深寒冰影 · 控场", theme: "stasis", color: "#50789c", subtitle: "荒野玫瑰 + 赤潮" },
    { name: "04 · 缚丝游侠 · 突袭", theme: "strand", color: "#4f8a6b", subtitle: "午夜契约 + 黎明守望" },
];

export const THEME_PALETTES = [
    { key: "twilight", name: "暮光紫", color: "#88738f" },
    { key: "solar", name: "烈日铜", color: "#c27546" },
    { key: "stasis", name: "冰川蓝", color: "#4e769b" },
    { key: "strand", name: "缚丝绿", color: "#4f8a6b" },
];

export const WEAPON_PERK_COLUMNS = [
    {
        key: "barrel",
        label: "枪管",
        options: [
            { label: "螺旋膛线", desc: "射程 +5 / 稳定性 +5", icon: ETCHED_GLYPHS[0] },
            { label: "箭头制退器", desc: "大幅修正后坐力方向", icon: ETCHED_GLYPHS[1] },
            { label: "小口径", desc: "射程 +7 / 稳定性 +7", icon: ETCHED_GLYPHS[2] },
        ],
    },
    {
        key: "mag",
        label: "弹匣",
        options: [
            { label: "高口径弹药", desc: "射程 +5 / 命中造成退缩", icon: ETCHED_GLYPHS[3] },
            { label: "战术弹匣", desc: "稳定性 +5 / 装填 +10", icon: ETCHED_GLYPHS[4] },
            { label: "精准弹药", desc: "射程 +10", icon: ETCHED_GLYPHS[5] },
        ],
    },
    {
        key: "trait1",
        label: "特性一",
        options: [
            { label: "终有一死", desc: "击杀换弹装入强化子弹", icon: ETCHED_GLYPHS[6] },
            { label: "亡命之徒", desc: "精密击杀大幅加速装填", icon: ETCHED_GLYPHS[0] },
            { label: "快速命中", desc: "连续精准命中提升稳定", icon: ETCHED_GLYPHS[1] },
        ],
    },
    {
        key: "trait2",
        label: "特性二",
        options: [
            { label: "萤火虫", desc: "精密击杀引发烈日爆炸", icon: ETCHED_GLYPHS[2] },
            { label: "狂暴", desc: "击败敌人短暂叠加增伤", icon: ETCHED_GLYPHS[3] },
            { label: "爆炸弹药", desc: "弹头命中后引爆范围伤害", icon: ETCHED_GLYPHS[4] },
        ],
    },
    {
        key: "origin",
        label: "起源特性",
        options: [
            { label: "先驱之证", desc: "击败强敌恢复部分生命", icon: ETCHED_GLYPHS[5] },
            { label: "精密制造", desc: "持续开火减少后坐力", icon: ETCHED_GLYPHS[6] },
            { label: "疾速突袭", desc: "切枪与瞄准速度提高", icon: ETCHED_GLYPHS[0] },
        ],
    },
];

export const WEAPON_SOCKET_COLUMNS = [
    {
        key: "mod",
        label: "武器模组",
        options: [
            { label: "无模组", desc: "默认配置", icon: ETCHED_GLYPHS[3] },
            { label: "备用弹匣", desc: "弹匣容量 +3", icon: ETCHED_GLYPHS[2] },
            { label: "平衡枪托", desc: "大幅收敛后坐力", icon: ETCHED_GLYPHS[4] },
        ],
    },
    {
        key: "mw",
        label: "大师杰作",
        options: [
            { label: "等级 1", desc: "基础强化", icon: ETCHED_GLYPHS[5] },
            { label: "等级 5", desc: "核心属性 +5", icon: ETCHED_GLYPHS[5] },
            { label: "等级 10 · 杰作", desc: "解锁亮金框与扫光", icon: ETCHED_GLYPHS[5] },
        ],
    },
    {
        key: "shader",
        label: "着色器",
        options: [
            { label: "暮光紫", desc: "经典暗紫星云", icon: ETCHED_GLYPHS[6] },
            { label: "烈日铜", desc: "炽烈日冕金铜", icon: ETCHED_GLYPHS[6] },
            { label: "冰川蓝", desc: "深寒极地冰蓝", icon: ETCHED_GLYPHS[6] },
            { label: "缚丝绿", desc: "编织翡翠翠绿", icon: ETCHED_GLYPHS[6] },
        ],
    },
    {
        key: "ornament",
        label: "外观皮肤",
        options: [
            { label: "默认外观", desc: "原厂涂装", icon: ETCHED_GLYPHS[1] },
            { label: "黑桃之末", desc: "黑金雕花纪念版", icon: ETCHED_GLYPHS[1] },
            { label: "黄金时代", desc: "白银鎏金典藏版", icon: ETCHED_GLYPHS[1] },
        ],
    },
    {
        key: "tracker",
        label: "击杀追踪",
        options: [
            { label: "已停用", desc: "不记录击杀", icon: ETCHED_GLYPHS[0] },
            { label: "战斗人员", desc: "追踪 PvE 击败总数", icon: ETCHED_GLYPHS[0] },
            { label: "熔炉竞技场", desc: "追踪 PvP 击败总数", icon: ETCHED_GLYPHS[0] },
        ],
    },
];

export const SOLAR_GROUPS = [
    {
        key: "abilities",
        title: "技能",
        columns: [
            {
                key: "classAbility",
                label: "职业技能",
                options: [
                    { label: "射手闪避", desc: "闪避瞬间自动装填当前手持武器。", icon: ETCHED_GLYPHS[0] },
                    { label: "赌徒闪避", desc: "在敌人附近闪避可完全充能你的近战技能。", icon: ETCHED_GLYPHS[1] },
                    { label: "杂技闪避", desc: "腾空翻转并使你与附近盟友获得焕光增伤。", icon: ETCHED_GLYPHS[2] },
                ],
            },
            {
                key: "jump",
                label: "跳跃",
                options: [
                    { label: "三段跳", desc: "在空中额外获得一次起跳机会，机动性拉满。", icon: ETCHED_GLYPHS[3] },
                    { label: "高跳", desc: "显著提升单次二段跳的垂直高度。", icon: ETCHED_GLYPHS[4] },
                    { label: "扫射跳跃", desc: "在空中拥有更锐利的横向转向控制力。", icon: ETCHED_GLYPHS[5] },
                ],
            },
            {
                key: "melee",
                label: "近战",
                options: [
                    { label: "加重飞刀", desc: "精密命中造成高额伤害并直接引爆灼烧目标。", icon: ETCHED_GLYPHS[6] },
                    { label: "飞刀戏法", desc: "呈扇形掷出三把炽热飞刀并施加灼烧。", icon: ETCHED_GLYPHS[0] },
                    { label: "近距爆炸刀", desc: "附着在表面并在敌人靠近时剧烈引爆。", icon: ETCHED_GLYPHS[1] },
                ],
            },
            {
                key: "grenade",
                label: "手雷",
                options: [
                    { label: "治疗手雷", desc: "为自己与附近盟友施加治愈与复原效果。", icon: ETCHED_GLYPHS[2] },
                    { label: "感应绊雷", desc: "粘附于墙面并在敌人穿过激光时引爆。", icon: ETCHED_GLYPHS[3] },
                    { label: "燃烧手雷", desc: "爆炸对范围内所有敌人施加大量灼烧层数。", icon: ETCHED_GLYPHS[4] },
                ],
            },
        ],
    },
    {
        key: "aspects",
        title: "星相",
        columns: [
            {
                key: "aspect1",
                label: "击败他们",
                options: [
                    {
                        label: "击败他们",
                        desc: "强化烈日超能；在焕光状态下以飞刀终结敌人将立即全额返还近战能量。",
                        icon: ETCHED_GLYPHS[5],
                    },
                    {
                        label: "准备就绪",
                        desc: "精密击败目标可叠加极速装填与操控增益，团队共享。",
                        icon: ETCHED_GLYPHS[6],
                    },
                ],
            },
            {
                key: "aspect2",
                label: "火药豪赌",
                options: [
                    {
                        label: "火药豪赌",
                        desc: "积累烈日击败充能，掷出一枚可在半空射爆的巨型烈日炸药包。",
                        icon: ETCHED_GLYPHS[1],
                    },
                    {
                        label: "准备就绪",
                        desc: "提升所有武器稳定性与装填速度，释放职业技能即刻叠满。",
                        icon: ETCHED_GLYPHS[2],
                    },
                ],
            },
        ],
    },
    {
        key: "fragments",
        title: "碎片",
        columns: [
            {
                key: "frag1",
                label: "火炬余烬",
                options: [
                    { label: "火炬余烬", desc: "充能近战命中目标时，使你和附近盟友进入焕光状态。", icon: ETCHED_GLYPHS[0] },
                    { label: "灼烧余烬", desc: "击败被灼烧的敌人可产生烈焰仙灵并回复近战能量。", icon: ETCHED_GLYPHS[3] },
                ],
            },
            {
                key: "frag2",
                label: "至高余烬",
                options: [
                    { label: "至高余烬", desc: "烈日武器或技能击败目标时延长焕光与复原持续时间。", icon: ETCHED_GLYPHS[4] },
                    { label: "灰烬余烬", desc: "对目标施加的灼烧层数大幅增加。", icon: ETCHED_GLYPHS[5] },
                ],
            },
            {
                key: "frag3",
                label: "焦炭余烬",
                options: [
                    { label: "焦炭余烬", desc: "你的烈日点燃爆炸会对受波及的目标继续施加灼烧。", icon: ETCHED_GLYPHS[6] },
                    { label: "喷发余烬", desc: "烈日点燃的作用半径显著扩大。", icon: ETCHED_GLYPHS[2] },
                ],
            },
            {
                key: "frag4",
                label: "怜悯余烬",
                options: [
                    { label: "怜悯余烬", desc: "拾取烈焰仙灵或复苏盟友时立即获得复原生命回复。", icon: ETCHED_GLYPHS[1] },
                    { label: "炽热余烬", desc: "灼烧敌人时职业技能充能速度大幅提高。", icon: ETCHED_GLYPHS[0] },
                ],
            },
            {
                key: "frag5",
                label: "安慰余烬",
                options: [
                    { label: "安慰余烬", desc: "施加于自身的焕光与复原效果基础持续时间延长 50%。", icon: ETCHED_GLYPHS[3] },
                    { label: "燃烧余烬", desc: "烈日超能最后一击触发范围点燃。", icon: ETCHED_GLYPHS[4] },
                ],
            },
        ],
    },
];

export const ACE_LORE_PARAGRAPHS = [
    "致那个把我干掉的家伙：",
    "如果你手里正握着「黑桃 A」，那说明我要么运气用光了，要么是你在背后放了冷枪。不过没关系——干我们这行的，谁都知道最后一张牌迟早会翻开。",
    "听好了，别把这把枪锁进积灰的保险库里。它生来就该听见扳机扣响、枪管发烫，在火星和硝烟里替你杀出一条活路。记住，计划永远赶不上变化，而变化永远赶不上一颗精准打进眉心的子弹。",
    "对了，拉曼面馆的账单我还欠着两碗，顺路帮我结了吧。我先去前面探路了，守护者。",
];

export function buildGearItem(slot, id, modOverride = null) {
    const name = GEAR_NAMES[slot]?.[id];
    if (!name) {
        return null;
    }
    const isWeapon = slot < 3;
    const isArmor = slot >= 5;
    const isExotic = slot === 0 && id === 0;
    const isArtifact = slot === 4;

    const base = isWeapon ? WEAPON_BASE[slot] : isArmor ? ARMOR_BASE[slot - 5] : [];
    const perks = modOverride?.perks || [0, 0, 0, 0, 0];
    const sockets = modOverride?.sockets || [0, 0, 0, 0, 0];

    const stats = base.map((val, idx) => {
        const variantDelta = id ? ((id * 7 + slot * 3 + idx * 5) % 15) - 7 : 0;
        const perkDelta = (perks[idx % 5] || 0) * 3 - (perks[(idx + 1) % 5] || 0);
        const mwDelta = sockets[1] === 2 ? 4 : sockets[1] === 1 ? 2 : 0;
        return Math.max(0, Math.min(100, val + variantDelta + perkDelta + mwDelta));
    });

    const powerBase = [414, 415, 409, 409, 409, 412, 405, 409, 408, 407][slot];
    const powerDelta = [0, 3, -4, 2, -6][id] || 0;
    const quality = isExotic ? "异域" : isArtifact ? "神器" : "传说";
    const rarity = isExotic ? "exotic" : isArtifact ? "artifact" : "legendary";
    const element = isWeapon
        ? slot === 0
            ? "动能"
            : (slot === 1 ? ["烈日", "虚空", "电弧", "烈日", "虚空"] : ["电弧", "烈日", "冰影", "虚空"])[id] || "烈日"
        : "";
    const ammo = isWeapon ? (slot === 2 ? "重武器" : slot === 1 && id === 1 ? "特殊武器" : "主武器") : "";
    const tier = isExotic ? 5 : 1 + ((slot * 2 + id + 1) % 5);

    return {
        slot,
        id,
        key: `${slot}:${id}`,
        name,
        type: isWeapon ? WEAPON_TYPES[slot] : SLOT_TYPES[slot],
        quality,
        rarity,
        tier,
        power: powerBase + powerDelta,
        element,
        elementGlyph: { 动能: "✧", 烈日: "☀", 电弧: "ϟ", 虚空: "◈", 冰影: "❄" }[element] || "",
        ammo,
        ammoGlyph: ammo === "重武器" ? "▥" : ammo === "特殊武器" ? "▮" : ammo ? "∞" : "",
        stats,
        rpm: isWeapon ? [140, 450, 360][slot] : null,
        mag: isWeapon ? [13, 36, 54][slot] + (sockets[0] === 1 ? 3 : 0) : null,
        kills: (slot + 1) * 642 + id * 189,
        trait: slot === 0 && id > 0 ? "区域静止框架" : TRAITS[slot],
        description: slot === 0 && id > 0 ? "精准连续命中可稳定压制目标并提升填装效率。" : TRAIT_DESC[slot],
        flavor: isExotic
            ? "「这一手，留给你。」—— 凯德-6"
            : ["「给我来这点！」", "「不要聆听。」", "「放下扳机，继续前进。」"][(slot + id) % 3],
        masterwork: isExotic || tier === 5 || (slot === 1 && id === 0) || sockets[1] === 2,
        hue: [0, 32, -46, 128, 195][id] || 0,
        iconSvg: SLOT_ICONS[slot],
    };
}
