<script setup>
import { FnIcon as UiIcon, FnButton as DestinyButton } from "@destiny/editor/index.js";
defineProps({ mode: String, undoable: Boolean, redoable: Boolean });
const emit = defineEmits(["mode", "undo", "redo"]);
</script>
<template>
    <nav class="toolbar fn-toolbar" aria-label="编辑工具">
        <div class="group fn-toolbar-group">
            <DestinyButton
                v-for="tool in [
                    { id: 'select', label: '选择', key: 'V', icon: 'mouse-pointer-2' },
                    { id: 'frame', label: '自由框选', key: 'F', icon: 'square-dashed' },
                ]"
                :key="tool.id"
                variant="invert"
                size="sm"
                :active="mode === tool.id"
                :data-tool="tool.id"
                :aria-label="tool.label"
                @click="emit('mode', tool.id)"
            >
                <UiIcon :name="tool.icon" :size="15" :stroke-width="1.7" />{{ tool.label
                }}<kbd>{{ tool.key }}</kbd>
            </DestinyButton>
        </div>
        <i class="divider"></i>
        <div class="group fn-toolbar-group">
            <DestinyButton
                class="icon-button"
                size="sm"
                variant="ghost"
                aria-label="撤销"
                title="撤销"
                :disabled="!undoable"
                @click="emit('undo')"
                ><UiIcon name="undo-2" :size="15" :stroke-width="1.7"
            /></DestinyButton>
            <DestinyButton
                class="icon-button"
                size="sm"
                variant="ghost"
                aria-label="重做"
                title="重做"
                :disabled="!redoable"
                @click="emit('redo')"
                ><UiIcon name="redo-2" :size="15" :stroke-width="1.7"
            /></DestinyButton>
        </div>
    </nav>
</template>
