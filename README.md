# Destiny UI (Vue 3 通用科幻工业风组件库)

FrameNote 工作台使用独立的 Vue 入口 `destiny-ui/editor`。组件清单、主题设置和可运行的接入示例见 [编辑器组件指南](./EDITOR.md)。


受《命运2》9.7.0.7 实机 UI/UX 启发的 **Vue 3 + JavaScript (`<script setup>`) + 纯 CSS Variables** 组件库，零第三方 CSS 框架依赖，既可用于 1:1 复刻科幻装备页，也可直接用于搭建通用的控制台、设置中心与数据展示 Web 应用。

## 在其他项目中安装

在使用方项目的根目录运行以下命令，从默认分支取得源码并安装已构建的组件库。

```sh
git clone git@github.com:LingYzh/d2-UI.git ../d2-UI
cd ../d2-UI
npm pack
```

回到使用方项目根目录，运行 `npm install ../d2-UI/destiny-ui-1.1.0.tgz`。已有组件库克隆时可直接在该目录打包。

仓库随附 ES 模块、UMD 和 CSS。通用组件从 `destiny-ui` 导入，编辑器组件从 `destiny-ui/editor` 导入。

## 组件 Demo

- 在仓库根目录运行 `pnpm install --frozen-lockfile` 和 `pnpm dev`，即可打开装备页、控制台、设置中心和组件展厅。
- 克隆仓库后，双击 [编辑器单文件 Demo](examples/editor/index.html) 可离线操作工作台，在右上角选择「组件样本」即可体验表单、按钮和光标。对应的 [Vue 源码](examples/editor/EditorDemo.vue) 可通过 `pnpm build:editor-demo` 重新构建。

## 核心特性

1. **双模指针系统（默认 PC 9.7.0.7 锐利白箭头 + 真实磁吸阻尼手柄双环光标）**：通过 `useDestinyCursor` 与 `DestinyCursor` 统一响应状态，一键在 `pc` / `ring` / `native` 之间切换。
2. **2.5D 三层视差与星轨舞台**：`DestinyShell` 内置后景星轨、中景主体、前景 UI 三层差速视差，并在打开全屏检视层或启用系统减少动态时自动平滑归零。
3. **零依赖 Web Audio 合成器音效**：`useDestinyAudio` 内置低通滤波拟物科技音效与长按线性升频充能音效，完整响应全局静音状态。
4. **完整通用组件集合（15 个组件 + 5 个 Composables）**：
    - 应用骨架：`DestinyShell`、`DestinyTopNav`、`DestinyNameplate`、`DestinyCursor`、`DestinyArrival`、`DestinyToast`
    - 交互与信息：`DestinyButton`（支持长按充能进度条）、`DestinyCard`、`DestinyStatBar`、`DestinySlotTile`
    - 高级布局与配置：`DestinyFlyoutPanel`（双侧防遮挡飞出容器）、`DestinyDrawer`、`DestinyModalStage`、`DestinyNodeMatrix`、`DestinySettingRow`

## 快速运行与构建

```bash
# 安装依赖
pnpm install

# 启动演示站（含 9.7.0.7 猎人装备页、通用控制台、设置中心与组件展厅）
pnpm dev

# 构建演示站
pnpm build

# 打包为可发布的 Vue 3 组件库 (ES + UMD + style.css)
pnpm build:lib
```

## 在通用 Vue 3 页面中使用

```vue
<script setup>
import { ref } from "vue";
import { DestinyShell, DestinyTopNav, DestinyCard, DestinyButton } from "destiny-ui";
import "destiny-ui/style.css";

const tab = ref("overview");
</script>

<template>
    <DestinyShell theme="twilight" initial-cursor="pc">
        <template #header>
            <DestinyTopNav
                v-model="tab"
                :tabs="[
                    { key: 'overview', label: '概览' },
                    { key: 'settings', label: '设置' },
                ]"
            />
        </template>

        <DestinyCard title="系统节点" subtitle="通用毛玻璃品质卡片" rarity="exotic">
            <DestinyButton variant="danger" :hold-duration="950">按住执行危险操作</DestinyButton>
        </DestinyCard>
    </DestinyShell>
</template>
```
