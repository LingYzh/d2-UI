<script setup>
import mark from "./framenote-mark.svg";
</script>
<template>
    <span class="fn-lockup">
        <span class="fn-mark" :style="{ '--mark': 'url(' + JSON.stringify(mark) + ')' }" aria-hidden="true"></span>
        <span class="fn-word">Frame<span>Note</span></span>
    </span>
</template>
<style scoped>
.fn-lockup {
    display: inline-flex;
    align-items: center;
    gap: 0.42em;
    font-size: 25px;
    line-height: 1;
    white-space: nowrap;
}
.fn-mark {
    width: 1.32em;
    height: 1.32em;
    background: var(--fn-mark-ink, #ebc990);
    mask: var(--mark) center / contain no-repeat;
}
.fn-word {
    font-family: "Segoe UI", Arial, sans-serif;
    font-weight: 620;
    letter-spacing: -0.055em;
}
.fn-word span {
    font-weight: 350;
}
@media (max-width: 520px) {
    .fn-lockup {
        font-size: 19px;
    }
}
</style>
