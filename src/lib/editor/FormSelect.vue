<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, useId } from "vue";
import UiIcon from "./UiIcon.vue";
import "../styles/hover-frame.css";

const props = defineProps({
    label: String,
    ariaLabel: String,
    triggerId: String,
    disabled: Boolean,
    modelValue: String,
    options: { type: Array, default: () => [] },
});
const emit = defineEmits(["update:modelValue"]);

const generatedId = useId();
const id = computed(() => props.triggerId || generatedId);
const trigger = ref(null);
const list = ref(null);
const opened = ref(false);
const active = ref(0);
const position = ref({});
let suppressFocusOut = false;

const current = computed(() => props.options.find((o) => o.value === props.modelValue));

function locate(event) {
    if (!opened.value || !trigger.value) return;
    if (event?.target === list.value) return;
    const box = trigger.value.getBoundingClientRect();
    const width = Math.min(innerWidth - 16, Math.max(box.width, 160));
    const below = innerHeight - box.bottom - 10;
    const above = box.top - 10;
    const flip = below < Math.min(200, props.options.length * 38) && above > below;
    position.value = {
        left: Math.max(8, Math.min(box.left, innerWidth - width - 8)) + "px",
        width: width + "px",
        maxHeight: Math.max(40, flip ? above : below) + "px",
        top: flip ? "auto" : box.bottom + 5 + "px",
        bottom: flip ? innerHeight - box.top + 5 + "px" : "auto",
    };
}

function showTopLayer() {
    const el = list.value;
    if (!el || typeof el.showPopover !== "function") return;
    try {
        if (!el.matches(":popover-open")) el.showPopover();
    } catch {
        // 降级依赖 fixed z-index
    }
}

function hideTopLayer() {
    const el = list.value;
    if (!el || typeof el.hidePopover !== "function") return;
    try {
        if (el.matches(":popover-open")) el.hidePopover();
    } catch {}
}

async function open() {
    if (!props.options.length || props.disabled) return;
    active.value = Math.max(
        0,
        props.options.findIndex((o) => o.value === props.modelValue),
    );
    opened.value = true;
    locate();
    await nextTick();
    showTopLayer();
    locate();
    list.value?.focus({ preventScroll: true });
    reveal();
}

function close(focus = false) {
    if (!opened.value) return;
    hideTopLayer();
    opened.value = false;
    if (focus) trigger.value?.focus({ preventScroll: true });
}

function onTriggerPointerDown() {
    if (!opened.value) return;
    // 防止点击已展开的触发按钮时，listbox 的 focusout 先把菜单关闭，紧接着 click 又重新打开造成闪烁
    suppressFocusOut = true;
    queueMicrotask(() => {
        suppressFocusOut = false;
    });
}

function onTriggerClick() {
    if (opened.value) close(true);
    else open();
}

function onListFocusOut(e) {
    if (suppressFocusOut) return;
    if (list.value?.contains(e.relatedTarget) || trigger.value?.contains(e.relatedTarget)) return;
    close();
}

function choose(i) {
    const option = props.options[i];
    hideTopLayer();
    opened.value = false;
    const before = document.activeElement;
    if (option) emit("update:modelValue", option.value);
    // 若外部 change 处理器未将焦点主动移往其它输入控件，则优雅归还焦点至触发按钮
    if (document.activeElement === before || document.activeElement === document.body) {
        trigger.value?.focus({ preventScroll: true });
    }
}

function reveal() {
    list.value?.children[active.value]?.scrollIntoView({ block: "nearest" });
}

function keys(e) {
    if (!opened.value) {
        if (["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            open();
        }
        return;
    }
    if (e.key === "Tab") {
        close(true);
        return;
    }
    if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close(true);
        return;
    }
    if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        choose(active.value);
        return;
    }
    const n = props.options.length;
    if (e.key === "Home") active.value = 0;
    else if (e.key === "End") active.value = n - 1;
    else if (e.key === "ArrowDown") active.value = (active.value + 1) % n;
    else if (e.key === "ArrowUp") active.value = (active.value + n - 1) % n;
    else return;
    e.preventDefault();
    reveal();
}

function outside(e) {
    if (opened.value && !trigger.value?.contains(e.target) && !list.value?.contains(e.target)) close();
}

onMounted(() => {
    document.addEventListener("pointerdown", outside, true);
    window.addEventListener("resize", locate);
    document.addEventListener("scroll", locate, true);
});

onUnmounted(() => {
    hideTopLayer();
    document.removeEventListener("pointerdown", outside, true);
    window.removeEventListener("resize", locate);
    document.removeEventListener("scroll", locate, true);
});
</script>

<template>
    <div class="form-select">
        <span v-if="label" :id="id + '-label'" class="control-label">{{ label }}</span>
        <button
            ref="trigger"
            :disabled="disabled || !options.length"
            type="button"
            class="select-trigger"
            :id="id"
            aria-haspopup="listbox"
            :aria-expanded="opened"
            :aria-controls="opened ? id + '-list' : undefined"
            :aria-label="label ? undefined : ariaLabel"
            :aria-labelledby="label ? id + '-label ' + id + '-value' : undefined"
            @pointerdown="onTriggerPointerDown"
            @click="onTriggerClick"
            @keydown="keys"
        >
            <span :id="id + '-value'">{{ current?.label }}</span
            ><UiIcon name="chevron-down" :size="14" :stroke-width="1.7" class="select-chevron" />
        </button>
        <Teleport v-if="opened || trigger" :to="trigger?.closest('.fn-ui') || 'body'">
            <Transition name="menu">
                <div
                    v-if="opened"
                    ref="list"
                    class="select-list"
                    popover="manual"
                    :id="id + '-list'"
                    role="listbox"
                    tabindex="-1"
                    :aria-label="label ? undefined : ariaLabel"
                    :aria-labelledby="label ? id + '-label' : undefined"
                    :aria-activedescendant="id + '-' + active"
                    :style="position"
                    @keydown="keys"
                    @focusout="onListFocusOut"
                >
                    <div
                        v-for="(option, i) in options"
                        :key="option.value"
                        :id="id + '-' + i"
                        role="option"
                        :aria-selected="option.value === modelValue"
                        :class="{ highlight: active === i }"
                        @pointermove="active = i"
                        @pointerdown.prevent
                        @click="choose(i)"
                    >
                        {{ option.label
                        }}<UiIcon
                            v-if="option.value === modelValue"
                            name="check"
                            :size="13"
                            :stroke-width="1.9"
                            class="option-check"
                        />
                    </div>
                </div>
            </Transition>
        </Teleport>
    </div>
</template>
