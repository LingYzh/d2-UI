# FrameNote 编辑器组件

适用于 Vue 3.5 的编辑器组件入口为 `destiny-ui/editor`。这套组件从 FrameNote 工作台修订稿中提炼，交互样本位于本仓库的 [编辑器单文件 Demo](examples/editor/index.html)。双击文件，选择右上角「组件样本」，即可离线试用。文件地址带上 `#components` 可以直接进入样本页。

## 接入

在使用方项目中通过本地路径安装 `destiny-ui`。库目录中的 `npm run build:lib` 同时构建主入口和编辑器入口，`npm run build:editor` 可单独重建编辑器。构建产物位于 `dist/editor/`，提供 ES 模块、CommonJS / UMD 和 CSS。Vue 由宿主应用提供。

```vue
<script setup>
import { ref } from "vue";
import { FnPanel, FnSelect, FnColor, FnCursor } from "destiny-ui/editor";
import "destiny-ui/editor/style.css";

const font = ref("serif");
const color = ref("#e8c98a");
const fonts = [
    { value: "serif", label: "衬线" },
    { value: "sans", label: "无衬线" },
];
</script>

<template>
    <section class="fn-ui">
        <FnPanel title="文字属性" style="height: 280px">
            <FnSelect v-model="font" label="字体" :options="fonts" />
            <FnColor v-model="color" aria-label="标题色值" />
        </FnPanel>
        <FnCursor :size="28" />
    </section>
</template>
```

每个预览区域用 `.fn-ui` 包裹，菜单和色盘会挂到触发器最近的主题容器。需要自定义光标的区域在容器中放一个 `FnCursor`。用 `--fn-panel`、`--fn-line` 和 `--control-on` 分别调整面板底色、细分隔线和控件强调色。`--control-speed` 控制表单状态切换时长，`--d-ease` 控制缓动曲线。

## 组件接口

| 组件 | 用法与交互 |
| --- | --- |
| FnButton | 支持 `variant`、`size`、`active`、`disabled`。带边框的 `default`、`invert`、`danger`、`exotic` 在悬停时展开外框。`text`、`plain`、`ghost` 只改变自身底色或边线。 |
| FnTabs | `v-model` 为当前标签，`options` 为字符串数组。底部细线按所选标签的实际宽度移动。 |
| FnSegments | `v-model` 配合 `{value, label, disabled?}[]`。适用于字重、对齐等互斥选项。 |
| FnWorkspace | 默认插槽是画布，左右面板分别使用 `#left`、`#right`。支持 `left-label`、`right-label`、`hide-panels` 与 `closeDrawer()`。 |
| FnPanel | 设置 `title` 或使用 `header` 插槽；正文默认可滚动，`footer` 插槽固定在下方。由父容器确定高度。 |
| FnScrollArea | 原生滚轮与触屏滚动，悬浮滑块可拖动，点击轨道可跳转。`both` 开启双轴，容器需有限定高度。 |
| FnSelect | `v-model` 接收字符串值，`options` 接收 `{value,label}[]`。支持上下翻转、方向键、Home、End、Enter 和 Escape。 |
| FnRange | 数值型 `v-model`，可设置 `min`、`max`、`unit`。拖动以 1 为步长，两侧按钮使用 `step-size`。 |
| FnColor | `v-model` 接收 HEX 颜色。支持 HSV 色板、色相拖动、预设色和 HEX 编辑；`compact` 适合工具条。 |
| FnSwitch | 布尔型 `v-model`；`label` 提供可见标签与读屏名称。 |
| FnInput | 单行文本框，支持字符串 `v-model`、中文输入法以及原生 `change`、`placeholder`、`maxlength` 等。可用外层 `label` 提供名称。与多行文本框共用单层焦点边框。 |
| FnTextarea | 字符串 `v-model`；原生输入属性透传给文本域。拖柄在 `min-height`、`max-height` 范围内调整高度，双击复位。 |
| FnToast | `message` 为非空时显示，清空后执行离场动效。显示时长由调用方掌握。 |
| FnCursor | 内置六种语义，主环锁定落点，外环轻微跟随。`size` 控制大小，`select-surface`、`cross-surface` 接受宿主的 CSS 选择器。 |
| FnCursorGlyph | 使用 `kind`、`axis`、`pressed`、`size` 在图例或预览中显示同一套光标。可用项由 `cursorModes` 导出。 |
| FnIcon | `name` 指定线性图标，`size` 和 `stroke-width` 调整尺寸与线宽。纯图标按钮由调用方提供可访问名称。 |
| FnBrand | FrameNote 矢量标志与字标组合，`--fn-mark-ink` 可覆盖标志色。 |

需要按一次拖动记录一次撤销时，`FnRange` 支持 `input(value, element)`、步进按钮的 `commit(value)` 与拖动结束的 `end`。`FnColor` 也提供 `input(value, element)` 和 `end`；`FnTextarea` 提供 `input(value, element)`。普通表单直接使用 `v-model` 即可。

## 画布工作区与工具栏

```vue
<FnWorkspace left-label="图层" right-label="属性" style="height: 80vh">
    <template #left><FnPanel title="图层">…</FnPanel></template>
    <div class="fn-toolbar" role="toolbar" aria-label="画布工具">
        <FnButton variant="invert" active>选择元素</FnButton>
        <FnButton variant="text">查找元素</FnButton>
    </div>
    <template #right><FnPanel title="属性">…</FnPanel></template>
</FnWorkspace>
```

工具栏和嵌套的 `.fn-toolbar-group` 同步各变体的高度，空间不足时整颗按钮换行。默认高度为 32px，可通过 `--fn-tool-height` 调整。带框按钮悬停时向外展开 2px 描边，静止后四边各留 2px 间隙，移开时反向收回。

工作区宽屏下支持独立收起两翼，画布随两侧同步伸缩。`--fn-left-width`、`--fn-right-width` 可分别指定面板宽度。视口宽度为 960px 及以下时改用互斥抽屉。箭头在指针靠近画布边缘 72px 内渐显，悬停或键盘聚焦时完全显示。Escape 或点击画布可关闭抽屉。设置 `data-theme="light"` 可使用浅色编辑器令牌。组件遵循系统减少动态效果的偏好。

原生 DOM 宿主可从同一入口导入 `mountPanelLayout(work, { left, center, right, leftLabel, rightLabel })`。传入工作区的三个直接子元素，为左右面板设置唯一 ID。返回的控制器支持 `closeDrawer()`、`setHidden(boolean)`、`destroy()`。
