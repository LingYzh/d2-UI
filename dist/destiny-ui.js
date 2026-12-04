import { ref as D, watch as W, reactive as ae, onMounted as H, onUnmounted as O, provide as re, inject as de, withDirectives as ue, openBlock as s, createElementBlock as d, normalizeStyle as P, normalizeClass as V, createElementVNode as l, vShow as ce, createStaticVNode as fe, createCommentVNode as h, createBlock as j, Transition as Q, withCtx as z, toDisplayString as g, computed as F, unref as B, renderSlot as T, createVNode as I, createTextVNode as Y, Fragment as q, renderList as X, nextTick as me } from "vue";
const ye = {
  hover: { type: "triangle", from: 1380, to: 1120, duration: 0.028, gain: 0.026, filter: 2600 },
  page: { type: "sine", from: 220, to: 390, duration: 0.14, gain: 0.04, filter: 1400 },
  equip: { type: "triangle", from: 260, to: 620, duration: 0.19, gain: 0.055, filter: 1900 },
  select: { type: "sine", from: 480, to: 680, duration: 0.09, gain: 0.036, filter: 2200 },
  lock: { type: "square", from: 240, to: 130, duration: 0.11, gain: 0.022, filter: 900 },
  inspect: { type: "sine", from: 540, to: 360, duration: 0.18, gain: 0.04, filter: 1500 },
  exotic: { type: "triangle", from: 190, to: 520, duration: 0.42, gain: 0.052, filter: 1350, harmonic: 1.5 },
  complete: { type: "sine", from: 440, to: 880, duration: 0.24, gain: 0.048, filter: 2600 },
  deny: { type: "sawtooth", from: 165, to: 98, duration: 0.2, gain: 0.028, filter: 650 }
};
function ve(e = !1) {
  const r = D(!!e);
  let a = null, t = null;
  function u() {
    if (r.value || typeof window > "u")
      return null;
    if (!a) {
      const f = window.AudioContext || window.webkitAudioContext;
      if (!f)
        return null;
      try {
        a = new f();
      } catch {
        return null;
      }
    }
    return a.state === "suspended" && a.resume().catch(() => {
    }), a;
  }
  function c(f) {
    const o = String(f || "").toLowerCase();
    if (o === "charge") {
      y();
      return;
    }
    const n = ye[o];
    if (!n || r.value)
      return;
    const i = u();
    if (i)
      try {
        const v = i.currentTime, b = v + n.duration, w = i.createBiquadFilter();
        w.type = "lowpass", w.frequency.setValueAtTime(n.filter || 2e3, v);
        const k = i.createGain();
        k.gain.setValueAtTime(1e-4, v), k.gain.exponentialRampToValueAtTime(n.gain, v + Math.min(0.014, n.duration * 0.25)), k.gain.exponentialRampToValueAtTime(1e-4, b);
        const S = i.createOscillator();
        if (S.type = n.type, S.frequency.setValueAtTime(n.from, v), n.to !== n.from && S.frequency.exponentialRampToValueAtTime(Math.max(20, n.to), b), S.connect(w), w.connect(k), k.connect(i.destination), S.start(v), S.stop(b + 0.02), n.harmonic) {
          const A = i.createOscillator(), E = i.createGain();
          A.type = "sine", A.frequency.setValueAtTime(n.from * n.harmonic, v), A.frequency.exponentialRampToValueAtTime(n.to * n.harmonic, b), E.gain.setValueAtTime(1e-4, v), E.gain.exponentialRampToValueAtTime(n.gain * 0.45, v + 0.04), E.gain.exponentialRampToValueAtTime(1e-4, b), A.connect(w), A.start(v), A.stop(b + 0.02);
        }
      } catch {
      }
  }
  function m() {
    if (!t)
      return;
    const { osc: f, gainNode: o, audio: n } = t;
    t = null;
    try {
      const i = n.currentTime;
      o.gain.cancelScheduledValues(i), o.gain.setValueAtTime(Math.max(1e-4, o.gain.value || 0.01), i), o.gain.exponentialRampToValueAtTime(1e-4, i + 0.06), f.stop(i + 0.08);
    } catch {
    }
  }
  function y(f = 1.05) {
    if (r.value) {
      m();
      return;
    }
    const o = u();
    if (o) {
      m();
      try {
        const n = o.currentTime, i = o.createOscillator(), v = o.createBiquadFilter(), b = o.createGain();
        i.type = "triangle", i.frequency.setValueAtTime(140, n), i.frequency.linearRampToValueAtTime(480, n + f), v.type = "lowpass", v.frequency.setValueAtTime(700, n), v.frequency.linearRampToValueAtTime(2200, n + f), b.gain.setValueAtTime(1e-4, n), b.gain.exponentialRampToValueAtTime(0.042, n + 0.14), i.connect(v), v.connect(b), b.connect(o.destination), i.start(n), t = { osc: i, gainNode: b, audio: o };
      } catch {
      }
    }
  }
  return W(r, (f) => {
    f && m();
  }), {
    muted: r,
    play: c,
    startCharge: y,
    stopCharge: m,
    toggleMute() {
      r.value = !r.value, r.value || c("select");
    }
  };
}
const pe = 'button:not(:disabled), a[href], [role="button"], [data-d-interactive], input, select, textarea, summary';
function he(e = {}) {
  const r = D(e.initialMode || "pc"), a = e.onHoverInteractive, t = ae({
    x: -100,
    y: -100,
    visible: !1,
    over: !1,
    pressed: !1,
    magnetRatio: 0
  });
  let u = -100, c = -100, m = -100, y = -100, f = !1, o = null, n = 0, i = !1;
  function v(p) {
    if (!p || typeof p.closest != "function")
      return null;
    const C = p.closest(pe);
    return !C || C.getAttribute("aria-disabled") === "true" ? null : C;
  }
  function b() {
    if (!o || !o.isConnected || r.value !== "ring" || i)
      return t.magnetRatio = 0, { tx: u, ty: c };
    const p = o.getBoundingClientRect();
    if (p.width <= 0 || p.height <= 0)
      return t.magnetRatio = 0, { tx: u, ty: c };
    const C = p.left + p.width / 2, R = p.top + p.height / 2, _ = u - C, ee = c - R, Z = p.width <= 120 && p.height <= 120 ? 0.24 : 0.14, G = 14, te = Math.max(-G, Math.min(G, -_ * Z)), J = Math.max(-G, Math.min(G, -ee * Z));
    return t.magnetRatio = 1, {
      tx: u + te,
      ty: c + J
    };
  }
  function w() {
    if (n = 0, r.value !== "ring" || !t.visible)
      return;
    const { tx: p, ty: C } = b(), R = i ? 1 : t.over ? 0.32 : 0.48;
    m += (p - m) * R, y += (C - y) * R, t.x = m, t.y = y, Math.abs(p - m) > 0.15 || Math.abs(C - y) > 0.15 ? n = requestAnimationFrame(w) : (m = p, y = C, t.x = p, t.y = C);
  }
  function k() {
    !n && r.value === "ring" && t.visible && typeof requestAnimationFrame == "function" && (n = requestAnimationFrame(w));
  }
  function S(p) {
    if (p === o)
      return;
    o = p;
    const C = !!p;
    t.over = C, C && typeof a == "function" && a(p), k();
  }
  function A(p) {
    if (p.pointerType === "touch") {
      t.visible = !1, S(null);
      return;
    }
    u = p.clientX, c = p.clientY, f || (f = !0, m = u, y = c, t.x = u, t.y = c), t.visible = !0, S(v(p.target)), k();
  }
  function E(p) {
    p.pointerType !== "touch" && (t.pressed = !0);
  }
  function $() {
    t.pressed = !1;
  }
  function M() {
    t.visible = !1, t.pressed = !1, S(null);
  }
  function x(p) {
    ["pc", "ring", "native"].includes(p) && (r.value = p);
  }
  function N() {
    const p = ["pc", "ring", "native"], C = p[(p.indexOf(r.value) + 1) % p.length];
    return r.value = C, C;
  }
  return W(r, (p) => {
    p === "ring" && f && (m = u, y = c, t.x = u, t.y = c, k());
  }), H(() => {
    typeof window < "u" && window.matchMedia && (i = window.matchMedia("(prefers-reduced-motion: reduce)").matches), window.addEventListener("pointermove", A, { passive: !0 }), window.addEventListener("pointerdown", E, { passive: !0 }), window.addEventListener("pointerup", $, { passive: !0 }), window.addEventListener("blur", M, { passive: !0 }), document.addEventListener("mouseleave", M, { passive: !0 });
  }), O(() => {
    n && cancelAnimationFrame(n), window.removeEventListener("pointermove", A), window.removeEventListener("pointerdown", E), window.removeEventListener("pointerup", $), window.removeEventListener("blur", M), document.removeEventListener("mouseleave", M);
  }), {
    mode: r,
    cursor: t,
    setMode: x,
    cycleMode: N
  };
}
function be(e, r = {}) {
  const a = r.orbitAmp ?? 6, t = r.midAmp ?? 11, u = r.uiAmp ?? 3.5, c = r.lerp ?? 0.14, m = ae({
    orbitX: 0,
    orbitY: 0,
    midX: 0,
    midY: 0,
    uiX: 0,
    uiY: 0
  });
  let y = 0, f = 0, o = 0, n = 0, i = 0, v = !1, b = !1;
  function w() {
    typeof window < "u" && window.matchMedia && (v = window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function k() {
    m.orbitX = -o * a, m.orbitY = -n * a, m.midX = -o * t, m.midY = -n * t, m.uiX = o * u, m.uiY = n * u;
    const x = e.value;
    x && (x.style.setProperty("--d-orbit-x", `${m.orbitX.toFixed(2)}px`), x.style.setProperty("--d-orbit-y", `${m.orbitY.toFixed(2)}px`), x.style.setProperty("--d-mid-x", `${m.midX.toFixed(2)}px`), x.style.setProperty("--d-mid-y", `${m.midY.toFixed(2)}px`), x.style.setProperty("--d-ui-x", `${m.uiX.toFixed(2)}px`), x.style.setProperty("--d-ui-y", `${m.uiY.toFixed(2)}px`));
  }
  function S() {
    i = 0;
    const x = v || b ? 0 : y, N = v || b ? 0 : f;
    if (o += (x - o) * c, n += (N - n) * c, Math.abs(x - o) < 2e-3 && Math.abs(N - n) < 2e-3) {
      o = x, n = N, k();
      return;
    }
    k(), i = requestAnimationFrame(S);
  }
  function A() {
    !i && typeof requestAnimationFrame == "function" && (i = requestAnimationFrame(S));
  }
  function E(x) {
    if (x.pointerType === "touch" || v || b)
      return;
    const N = e.value;
    if (!N)
      return;
    const p = N.getBoundingClientRect();
    if (p.width <= 0 || p.height <= 0)
      return;
    const C = (x.clientX - p.left) / p.width * 2 - 1, R = (x.clientY - p.top) / p.height * 2 - 1;
    y = Math.max(-1, Math.min(1, C)), f = Math.max(-1, Math.min(1, R)), A();
  }
  function $() {
    y = 0, f = 0, A();
  }
  function M(x) {
    b = !!x, b && $();
  }
  return H(() => {
    w(), k(), window.addEventListener("pointermove", E, { passive: !0 }), window.addEventListener("blur", $, { passive: !0 }), document.addEventListener("mouseleave", $, { passive: !0 });
  }), O(() => {
    i && cancelAnimationFrame(i), window.removeEventListener("pointermove", E), window.removeEventListener("blur", $), document.removeEventListener("mouseleave", $);
  }), r.pausedRef && W(r.pausedRef, (x) => M(x), { immediate: !0 }), {
    coords: m,
    reset: $,
    setPaused: M
  };
}
const ie = Symbol("destiny-ui-context");
function ge(e) {
  return re(ie, e), e;
}
function K() {
  const e = de(ie, null);
  if (e)
    return e;
  const r = D(!1), a = D("pc");
  return {
    cursorMode: a,
    setCursorMode(t) {
      a.value = t;
    },
    cycleCursorMode() {
      const t = ["pc", "ring", "native"];
      return a.value = t[(t.indexOf(a.value) + 1) % t.length], a.value;
    },
    muted: r,
    toggleMute() {
      r.value = !r.value;
    },
    playSound() {
    },
    startChargeSound() {
    },
    stopChargeSound() {
    },
    notify() {
    }
  };
}
const L = (e, r) => {
  const a = e.__vccOpts || e;
  for (const [t, u] of r)
    a[t] = u;
  return a;
}, we = {
  __name: "DestinyCursor",
  props: {
    x: { type: Number, default: -100 },
    y: { type: Number, default: -100 },
    visible: { type: Boolean, default: !1 },
    over: { type: Boolean, default: !1 },
    pressed: { type: Boolean, default: !1 }
  },
  setup(e) {
    return (r, a) => ue((s(), d("div", {
      class: V(["d-cursor-ring-el", { "is-over": e.over, "is-pressed": e.pressed }]),
      style: P({ transform: `translate3d(${e.x.toFixed(1)}px, ${e.y.toFixed(1)}px, 0)` }),
      "aria-hidden": "true"
    }, [...a[0] || (a[0] = [
      l("span", { class: "d-cursor-halo" }, null, -1),
      l("span", { class: "d-cursor-outer" }, null, -1),
      l("span", { class: "d-cursor-core" }, null, -1)
    ])], 6)), [
      [ce, e.visible]
    ]);
  }
}, oe = /* @__PURE__ */ L(we, [["__scopeId", "data-v-49ee7207"]]), $e = {
  __name: "DestinyArrival",
  props: {
    duration: { type: Number, default: 860 },
    enabled: { type: Boolean, default: !0 }
  },
  emits: ["done"],
  setup(e, { emit: r }) {
    const a = e, t = r, u = D(a.enabled);
    return H(() => {
      var m;
      if (!a.enabled)
        return;
      if (typeof window < "u" && ((m = window.matchMedia) == null ? void 0 : m.call(window, "(prefers-reduced-motion: reduce)").matches)) {
        u.value = !1, t("done");
        return;
      }
      setTimeout(() => {
        u.value = !1, t("done");
      }, a.duration);
    }), (c, m) => u.value ? (s(), d("div", {
      key: 0,
      class: "d-arrival",
      style: P({ "--d-arrive-ms": `${e.duration}ms` }),
      "aria-hidden": "true"
    }, [...m[0] || (m[0] = [
      fe('<svg viewBox="0 0 140 140" data-v-b0cffb79><g class="d-arrival-lines" data-v-b0cffb79><circle cx="70" cy="70" r="42" data-v-b0cffb79></circle><circle cx="70" cy="70" r="48" data-v-b0cffb79></circle><circle cx="70" cy="70" r="52" data-v-b0cffb79></circle><path d="M2 30l136 80M2 110l136-80M2 70h136M70 2v136M26 26l88 88M114 26l-88 88" data-v-b0cffb79></path></g><g class="d-arrival-morph d-m1" data-v-b0cffb79><path d="m70 40-17 30h34zm-19 33-17 29h34zm38 0-17 29h34z" data-v-b0cffb79></path></g><g class="d-arrival-morph d-m2" data-v-b0cffb79><path d="m70 39 22 13-22 13-22-13zm-23 16 20 12v27L47 82zm46 0v27L73 94V67z" data-v-b0cffb79></path></g><g class="d-arrival-morph d-m3" data-v-b0cffb79><path d="M43 44h13l14 13 14-13h13L70 70zm0 17h13l14 13 14-13h13L70 87zm0 17h13l14 13 14-13h13l-27 26z" data-v-b0cffb79></path></g></svg>', 1)
    ])], 4)) : h("", !0);
  }
}, se = /* @__PURE__ */ L($e, [["__scopeId", "data-v-b0cffb79"]]), ke = {
  __name: "DestinyToast",
  props: {
    message: { type: String, default: "" },
    tone: { type: String, default: "neutral" }
  },
  setup(e) {
    return (r, a) => (s(), j(Q, { name: "d-toast-fade" }, {
      default: z(() => [
        e.message ? (s(), d("output", {
          key: 0,
          class: V(["d-toast", `d-toast--${e.tone}`]),
          "aria-live": "polite"
        }, [
          a[0] || (a[0] = l("span", {
            class: "d-toast-dot",
            "aria-hidden": "true"
          }, "◈", -1)),
          l("span", null, g(e.message), 1)
        ], 2)) : h("", !0)
      ]),
      _: 1
    }));
  }
}, le = /* @__PURE__ */ L(ke, [["__scopeId", "data-v-89c65b13"]]);
function xe(e = {}) {
  const r = e.duration ?? 950, a = D(!1), t = D(0);
  let u = 0, c = 0;
  function m() {
    var o;
    a.value && (a.value = !1, t.value = 0, u && (cancelAnimationFrame(u), u = 0), (o = e.onCancel) == null || o.call(e));
  }
  function y(o) {
    var v;
    if (!a.value)
      return;
    const n = o - c, i = Math.min(1, n / r);
    if (t.value = i, i >= 1) {
      a.value = !1, t.value = 0, u = 0, (v = e.onComplete) == null || v.call(e);
      return;
    }
    u = requestAnimationFrame(y);
  }
  function f() {
    var o;
    a.value || (a.value = !0, t.value = 0, c = performance.now(), (o = e.onStart) == null || o.call(e), u = requestAnimationFrame(y));
  }
  return O(m), {
    charging: a,
    progress: t,
    start: f,
    cancel: m
  };
}
const Se = ["type", "disabled", "aria-pressed"], Me = { class: "d-btn-content" }, Ce = {
  key: 0,
  class: "d-btn-kbd"
}, Te = {
  __name: "DestinyButton",
  props: {
    type: {
      type: String,
      default: "button"
    },
    variant: {
      type: String,
      default: "default"
      // default | invert | ghost | text | plain | danger | exotic
    },
    size: {
      type: String,
      default: "md"
      // sm | md | lg
    },
    active: { type: Boolean, default: !1 },
    disabled: { type: Boolean, default: !1 },
    kbd: { type: String, default: "" },
    holdDuration: { type: Number, default: 0 },
    block: { type: Boolean, default: !1 },
    sound: { type: String, default: "select" }
  },
  emits: ["click", "hold-complete", "hold-cancel"],
  setup(e, { emit: r }) {
    const a = e, t = r, u = K(), c = F(() => a.holdDuration > 0), m = xe({
      duration: a.holdDuration || 950,
      onStart() {
        u.startChargeSound((a.holdDuration || 950) / 1e3);
      },
      onCancel() {
        u.stopChargeSound(), t("hold-cancel");
      },
      onComplete() {
        u.stopChargeSound(), t("hold-complete");
      }
    });
    function y(n) {
      a.disabled || c.value || (a.sound && u.playSound(a.sound), t("click", n));
    }
    function f(n) {
      a.disabled || !c.value || n.button !== 0 && n.pointerType === "mouse" || (n.preventDefault(), m.start());
    }
    function o() {
      c.value && m.cancel();
    }
    return (n, i) => (s(), d("button", {
      type: e.type,
      class: V(["d-btn", [
        `d-btn--${e.variant}`,
        `d-btn--${e.size}`,
        {
          "is-active": e.active,
          "is-block": e.block,
          "is-charging": B(m).charging.value
        }
      ]]),
      disabled: e.disabled,
      "aria-pressed": e.active ? "true" : void 0,
      onClick: y,
      onPointerdown: f,
      onPointerup: o,
      onPointerleave: o,
      onPointercancel: o
    }, [
      c.value ? (s(), d("span", {
        key: 0,
        class: "d-btn-charge-bar",
        style: P({ transform: `scaleX(${B(m).progress.value})` }),
        "aria-hidden": "true"
      }, null, 4)) : h("", !0),
      c.value ? (s(), d("span", {
        key: 1,
        class: "d-btn-charge-fill",
        style: P({ transform: `scaleX(${B(m).progress.value})` }),
        "aria-hidden": "true"
      }, null, 4)) : h("", !0),
      l("span", Me, [
        e.kbd ? (s(), d("kbd", Ce, g(e.kbd), 1)) : h("", !0),
        T(n.$slots, "default", {}, void 0, !0)
      ])
    ], 42, Se));
  }
}, U = /* @__PURE__ */ L(Te, [["__scopeId", "data-v-64e64e1b"]]), Ve = {
  key: 0,
  class: "d-orbit",
  "aria-hidden": "true"
}, Ae = { class: "d-stage-body" }, De = {
  key: 0,
  class: "d-footer"
}, Ee = { class: "d-footer-left" }, Be = { class: "d-footer-label" }, Le = { class: "d-footer-right" }, Pe = {
  __name: "DestinyShell",
  props: {
    theme: { type: String, default: "twilight" },
    // twilight | solar | stasis | strand
    mistColor: { type: String, default: "" },
    tintColor: { type: String, default: "" },
    initialCursor: { type: String, default: "pc" },
    // pc | ring | native
    initialMuted: { type: Boolean, default: !1 },
    showArrival: { type: Boolean, default: !0 },
    showOrbit: { type: Boolean, default: !0 },
    showFooter: { type: Boolean, default: !0 },
    footerLabel: { type: String, default: "DESTINY UI" },
    parallaxPaused: { type: Boolean, default: !1 }
  },
  emits: ["cursor-change", "mute-change"],
  setup(e, { expose: r, emit: a }) {
    const t = e, u = a, c = D(null), m = D(""), y = D("neutral");
    let f = null;
    const o = ve(t.initialMuted), { mode: n, cursor: i, setMode: v, cycleMode: b } = he({
      initialMode: t.initialCursor,
      onHoverInteractive() {
        o.play("hover");
      }
    }), w = F(() => t.parallaxPaused);
    be(c, { pausedRef: w });
    function k($, M = "neutral", x = 2e3) {
      m.value = $, y.value = M, clearTimeout(f), f = setTimeout(() => {
        m.value = "";
      }, x);
    }
    W(n, ($) => u("cursor-change", $)), W(o.muted, ($) => u("mute-change", $));
    const S = ge({
      cursorMode: n,
      setCursorMode: v,
      cycleCursorMode() {
        const $ = b();
        return o.play("select"), $;
      },
      muted: o.muted,
      toggleMute: o.toggleMute,
      playSound: o.play,
      startChargeSound: o.startCharge,
      stopChargeSound: o.stopCharge,
      notify: k
    }), A = F(() => {
      const $ = {};
      return t.mistColor && ($["--d-mist"] = t.mistColor), t.tintColor && ($["--d-tint"] = t.tintColor), $;
    }), E = F(() => n.value === "ring" ? "◎ 手柄光标" : n.value === "native" ? "↖ 系统指针" : "◢ PC 指针");
    return r({
      context: S,
      notify: k
    }), ($, M) => (s(), d("div", {
      class: V(["d-root d-shell d-theme", [`d-theme--${e.theme}`, `d-cursor-${B(n)}`]]),
      style: P(A.value)
    }, [
      T($.$slots, "header", {}, void 0, !0),
      l("main", {
        ref_key: "stageRef",
        ref: c,
        class: "d-stage"
      }, [
        e.showOrbit ? (s(), d("div", Ve, [...M[2] || (M[2] = [
          l("div", { class: "d-orbit-ring" }, null, -1),
          l("div", { class: "d-orbit-cross" }, null, -1)
        ])])) : h("", !0),
        l("div", Ae, [
          T($.$slots, "default", {}, void 0, !0)
        ]),
        I(le, {
          message: m.value,
          tone: y.value
        }, null, 8, ["message", "tone"]),
        e.showArrival ? (s(), j(se, { key: 1 })) : h("", !0)
      ], 512),
      e.showFooter ? (s(), d("footer", De, [
        l("div", Ee, [
          M[3] || (M[3] = l("span", {
            class: "d-footer-mark",
            "aria-hidden": "true"
          }, "◈", -1)),
          l("span", Be, g(e.footerLabel), 1),
          T($.$slots, "footer-left", {}, void 0, !0)
        ]),
        l("div", Le, [
          T($.$slots, "footer-right", {}, void 0, !0),
          I(U, {
            size: "sm",
            variant: "invert",
            active: B(n) === "ring",
            sound: "",
            onClick: M[0] || (M[0] = (x) => B(S).cycleCursorMode())
          }, {
            default: z(() => [
              Y(g(E.value), 1)
            ]),
            _: 1
          }, 8, ["active"]),
          I(U, {
            size: "sm",
            variant: "invert",
            active: !B(o).muted.value,
            sound: "",
            onClick: M[1] || (M[1] = (x) => B(o).toggleMute())
          }, {
            default: z(() => [
              Y(g(B(o).muted.value ? "♩ 已静音" : "♫ 音效开启"), 1)
            ]),
            _: 1
          }, 8, ["active"])
        ])
      ])) : h("", !0),
      B(n) === "ring" ? (s(), j(oe, {
        key: 1,
        x: B(i).x,
        y: B(i).y,
        visible: B(i).visible,
        over: B(i).over,
        pressed: B(i).pressed
      }, null, 8, ["x", "y", "visible", "over", "pressed"])) : h("", !0)
    ], 6));
  }
}, Ne = /* @__PURE__ */ L(Pe, [["__scopeId", "data-v-a8723960"]]), qe = { class: "d-banner" }, Re = {
  class: "d-nav",
  "aria-label": "主导航"
}, Fe = {
  class: "d-nav-tabs",
  role: "tablist"
}, ze = ["aria-selected", "aria-current", "onClick"], Xe = {
  key: 0,
  class: "d-nav-icon",
  "aria-hidden": "true"
}, Ye = {
  __name: "DestinyTopNav",
  props: {
    tabs: {
      type: Array,
      default: () => []
      // [{ key, label, icon? }]
    },
    modelValue: {
      type: [String, Number],
      default: ""
    },
    enableShortcuts: {
      type: Boolean,
      default: !0
    },
    shortcutDisabled: {
      type: Boolean,
      default: !1
    }
  },
  emits: ["update:modelValue", "change"],
  setup(e, { emit: r }) {
    const a = e, t = r, u = K();
    function c(f) {
      f !== a.modelValue && (u.playSound("page"), t("update:modelValue", f), t("change", f));
    }
    function m(f) {
      if (!a.tabs.length)
        return;
      const o = a.tabs.findIndex((i) => i.key === a.modelValue), n = ((o < 0 ? 0 : o) + f + a.tabs.length) % a.tabs.length;
      c(a.tabs[n].key);
    }
    function y(f) {
      var i;
      if (!a.enableShortcuts || a.shortcutDisabled || f.ctrlKey || f.metaKey || f.altKey || f.repeat)
        return;
      const o = (i = f.target) == null ? void 0 : i.tagName;
      if (o === "INPUT" || o === "TEXTAREA" || o === "SELECT")
        return;
      const n = f.key.toLowerCase();
      n === "a" ? m(-1) : n === "d" && m(1);
    }
    return H(() => {
      window.addEventListener("keydown", y);
    }), O(() => {
      window.removeEventListener("keydown", y);
    }), (f, o) => (s(), d("header", qe, [
      T(f.$slots, "left", {}, void 0, !0),
      l("nav", Re, [
        e.tabs.length > 1 ? (s(), d("button", {
          key: 0,
          type: "button",
          class: "d-nav-step",
          "aria-label": "上一页 (A)",
          onClick: o[0] || (o[0] = (n) => m(-1))
        }, " A ")) : h("", !0),
        l("div", Fe, [
          (s(!0), d(q, null, X(e.tabs, (n) => (s(), d("button", {
            key: n.key,
            type: "button",
            role: "tab",
            class: V(["d-nav-tab", { "is-active": n.key === e.modelValue }]),
            "aria-selected": n.key === e.modelValue ? "true" : "false",
            "aria-current": n.key === e.modelValue ? "page" : void 0,
            onClick: (i) => c(n.key)
          }, [
            n.icon ? (s(), d("span", Xe, g(n.icon), 1)) : h("", !0),
            l("span", null, g(n.label), 1)
          ], 10, ze))), 128))
        ]),
        e.tabs.length > 1 ? (s(), d("button", {
          key: 1,
          type: "button",
          class: "d-nav-step",
          "aria-label": "下一页 (D)",
          onClick: o[1] || (o[1] = (n) => m(1))
        }, " D ")) : h("", !0)
      ])
    ]));
  }
}, He = /* @__PURE__ */ L(Ye, [["__scopeId", "data-v-8779254c"]]), Oe = { class: "d-nameplate-emblem" }, Ge = { class: "d-nameplate-info" }, Ie = { class: "d-nameplate-title" }, We = {
  key: 0,
  class: "d-nameplate-sub"
}, Ke = { key: 0 }, je = {
  key: 1,
  class: "d-nameplate-badge"
}, Ue = {
  key: 0,
  class: "d-nameplate-metrics d-tabular"
}, Ze = {
  key: 0,
  "aria-hidden": "true"
}, Je = {
  __name: "DestinyNameplate",
  props: {
    title: { type: String, required: !0 },
    subtitle: { type: String, default: "" },
    badge: { type: String, default: "" },
    metrics: {
      type: Array,
      default: () => []
      // [{ icon: '✦', value: '1,286' }]
    },
    accent: { type: String, default: "#f2c373" },
    gradient: {
      type: String,
      default: "linear-gradient(118deg, #ac514a 0 22%, #be7148 22.1% 42%, #e0a049 42.2% 57%, #8e6c47 57.2% 62%, #2c2434 62.2% 78%, #151c2b 78.2%)"
    }
  },
  setup(e) {
    return (r, a) => (s(), d("div", {
      class: "d-nameplate",
      style: P({ "--d-plate-accent": e.accent, "--d-plate-bg": e.gradient })
    }, [
      l("div", Oe, [
        T(r.$slots, "emblem", {}, () => [
          a[0] || (a[0] = l("svg", {
            viewBox: "0 0 60 60",
            "aria-hidden": "true"
          }, [
            l("circle", {
              cx: "30",
              cy: "30",
              r: "22"
            }),
            l("circle", {
              cx: "30",
              cy: "30",
              r: "17"
            }),
            l("path", { d: "M30 2v56M2 30h56M14 14l32 32M46 14L14 46M30 9l8 21-8 21-8-21Z" })
          ], -1))
        ], !0)
      ]),
      l("div", Ge, [
        l("strong", Ie, g(e.title), 1),
        e.subtitle || e.badge ? (s(), d("div", We, [
          e.subtitle ? (s(), d("span", Ke, g(e.subtitle), 1)) : h("", !0),
          e.badge ? (s(), d("span", je, g(e.badge), 1)) : h("", !0)
        ])) : h("", !0)
      ]),
      e.metrics.length ? (s(), d("div", Ue, [
        (s(!0), d(q, null, X(e.metrics, (t, u) => (s(), d("span", { key: u }, [
          t.icon ? (s(), d("i", Ze, g(t.icon), 1)) : h("", !0),
          Y(" " + g(t.value), 1)
        ]))), 128))
      ])) : h("", !0)
    ], 4));
  }
}, Qe = /* @__PURE__ */ L(Je, [["__scopeId", "data-v-e44d926e"]]), _e = {
  key: 0,
  class: "d-card-head"
}, et = { class: "d-card-title-row" }, tt = { class: "d-card-title" }, nt = {
  key: 0,
  class: "d-card-badge"
}, at = {
  key: 0,
  class: "d-card-sub"
}, it = {
  key: 1,
  class: "d-card-footer"
}, ot = {
  __name: "DestinyCard",
  props: {
    title: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    badge: { type: String, default: "" },
    rarity: {
      type: String,
      default: "neutral"
      // neutral | legendary | exotic | artifact | solar
    },
    closable: { type: Boolean, default: !1 },
    padded: { type: Boolean, default: !0 }
  },
  emits: ["close"],
  setup(e, { emit: r }) {
    const a = r;
    return (t, u) => (s(), d("article", {
      class: V(["d-card", `d-card--${e.rarity}`])
    }, [
      e.title || e.subtitle || t.$slots.header ? (s(), d("header", _e, [
        T(t.$slots, "header", {}, () => [
          l("div", et, [
            l("strong", tt, g(e.title), 1),
            e.badge ? (s(), d("span", nt, g(e.badge), 1)) : h("", !0)
          ]),
          e.subtitle ? (s(), d("div", at, g(e.subtitle), 1)) : h("", !0)
        ], !0),
        e.closable ? (s(), d("button", {
          key: 0,
          type: "button",
          class: "d-card-close",
          "aria-label": "关闭",
          onClick: u[0] || (u[0] = (c) => a("close"))
        }, " × ")) : h("", !0)
      ])) : h("", !0),
      l("div", {
        class: V(["d-card-body", { "is-padded": e.padded }])
      }, [
        T(t.$slots, "default", {}, void 0, !0)
      ], 2),
      t.$slots.footer ? (s(), d("footer", it, [
        T(t.$slots, "footer", {}, void 0, !0)
      ])) : h("", !0)
    ], 2));
  }
}, st = /* @__PURE__ */ L(ot, [["__scopeId", "data-v-5d2553f0"]]), lt = { class: "d-stat-row" }, rt = { class: "d-stat-label" }, dt = { class: "d-stat-track" }, ut = { class: "d-stat-num d-tabular" }, ct = {
  __name: "DestinyStatBar",
  props: {
    label: { type: String, required: !0 },
    value: { type: Number, required: !0 },
    max: { type: Number, default: 100 },
    compareValue: { type: Number, default: null },
    showDeltaText: { type: Boolean, default: !0 },
    accentColor: { type: String, default: "" }
  },
  setup(e) {
    const r = e, a = F(() => r.compareValue === null || r.compareValue === void 0 ? 0 : r.value - r.compareValue), t = (y) => Math.max(0, Math.min(100, y / r.max * 100)), u = F(() => {
      const y = a.value > 0 ? r.value - a.value : r.value;
      return t(y);
    }), c = F(() => {
      const y = Math.min(r.value, r.value - a.value);
      return t(y);
    }), m = F(() => {
      const y = Math.max(r.value, r.value - a.value);
      return Math.max(0, t(y) - c.value);
    });
    return (y, f) => (s(), d("div", lt, [
      l("span", rt, g(e.label), 1),
      l("span", dt, [
        l("i", {
          class: "d-stat-fill",
          style: P({ width: `${u.value}%`, backgroundColor: e.accentColor || void 0 })
        }, null, 4),
        a.value !== 0 ? (s(), d("b", {
          key: 0,
          class: V(["d-stat-diff", a.value > 0 ? "is-up" : "is-down"]),
          style: P({ left: `${c.value}%`, width: `${m.value}%` })
        }, null, 6)) : h("", !0)
      ]),
      l("strong", ut, [
        Y(g(e.value) + " ", 1),
        e.showDeltaText && a.value !== 0 ? (s(), d("em", {
          key: 0,
          class: V(a.value > 0 ? "is-up" : "is-down")
        }, g(a.value > 0 ? `+${a.value}` : a.value), 3)) : h("", !0)
      ])
    ]));
  }
}, ft = /* @__PURE__ */ L(ct, [["__scopeId", "data-v-4765cdd1"]]), mt = ["aria-label", "aria-pressed"], yt = { class: "d-tile-inner" }, vt = {
  key: 0,
  class: "d-tile-watermark",
  "aria-hidden": "true"
}, pt = {
  key: 1,
  class: "d-tile-pips",
  "aria-hidden": "true"
}, ht = {
  key: 2,
  class: "d-tile-element",
  "aria-hidden": "true"
}, bt = {
  key: 3,
  class: "d-tile-ammo",
  "aria-hidden": "true"
}, gt = {
  key: 4,
  class: "d-tile-lock",
  "aria-label": "已锁定"
}, wt = {
  __name: "DestinySlotTile",
  props: {
    shape: { type: String, default: "square" },
    // square | diamond
    rarity: { type: String, default: "legendary" },
    // neutral | legendary | exotic | artifact | solar
    masterwork: { type: Boolean, default: !1 },
    tier: { type: Number, default: 0 },
    watermark: { type: String, default: "" },
    elementGlyph: { type: String, default: "" },
    ammoGlyph: { type: String, default: "" },
    locked: { type: Boolean, default: !1 },
    selected: { type: Boolean, default: !1 },
    equipped: { type: Boolean, default: !1 },
    label: { type: String, default: "" },
    size: { type: String, default: "" }
  },
  emits: ["click", "contextmenu", "pointerenter", "pointerleave", "focus"],
  setup(e, { emit: r }) {
    const a = r;
    return (t, u) => (s(), d("button", {
      type: "button",
      class: V(["d-tile", [
        `d-tile--${e.shape}`,
        `d-tile--${e.rarity}`,
        {
          "is-masterwork": e.masterwork,
          "is-selected": e.selected,
          "is-equipped": e.equipped
        }
      ]]),
      style: P(e.size ? { width: e.size, height: e.size } : void 0),
      "aria-label": e.label || void 0,
      "aria-pressed": e.selected ? "true" : void 0,
      onClick: u[0] || (u[0] = (c) => a("click", c)),
      onContextmenu: u[1] || (u[1] = (c) => a("contextmenu", c)),
      onPointerenter: u[2] || (u[2] = (c) => a("pointerenter", c)),
      onPointerleave: u[3] || (u[3] = (c) => a("pointerleave", c)),
      onFocus: u[4] || (u[4] = (c) => a("focus", c))
    }, [
      l("span", yt, [
        T(t.$slots, "default", {}, void 0, !0),
        e.watermark && e.shape === "square" ? (s(), d("span", vt, g(e.watermark), 1)) : h("", !0),
        e.tier > 0 && e.shape === "square" ? (s(), d("span", pt, [
          (s(!0), d(q, null, X(Math.min(5, e.tier), (c) => (s(), d("i", { key: c }))), 128))
        ])) : h("", !0),
        e.elementGlyph && e.shape === "square" ? (s(), d("span", ht, g(e.elementGlyph), 1)) : h("", !0),
        e.ammoGlyph && e.shape === "square" ? (s(), d("span", bt, g(e.ammoGlyph), 1)) : h("", !0),
        e.locked && e.shape === "square" ? (s(), d("span", gt, "◆")) : h("", !0)
      ])
    ], 46, mt));
  }
}, $t = /* @__PURE__ */ L(wt, [["__scopeId", "data-v-0619b335"]]), kt = {
  __name: "DestinyFlyoutPanel",
  props: {
    open: { type: Boolean, default: !1 },
    anchorEl: { type: Object, default: null },
    side: { type: String, default: "left" },
    // left | right
    gridWidth: { type: Number, default: 238 },
    detailWidth: { type: Number, default: 340 },
    gap: { type: Number, default: 8 }
  },
  emits: ["pointerenter", "pointerleave", "close"],
  setup(e, { expose: r, emit: a }) {
    const t = e, u = a, c = D(null), m = D(null), y = D(null), f = D(!1), o = D({}), n = D({});
    function i() {
      var J, ne;
      if (!t.open || !t.anchorEl || !c.value)
        return;
      const v = c.value.getBoundingClientRect(), b = t.anchorEl.getBoundingClientRect(), w = v.width, k = v.height, S = b.left - v.left, A = b.top - v.top, E = b.width;
      if (f.value = w < 780, f.value) {
        o.value = {}, n.value = {};
        return;
      }
      const $ = 10, M = t.side === "left", x = Math.max(0, S - t.gap - $), N = Math.max(0, w - S - E - t.gap - $), p = Math.min(t.gridWidth, M ? x : N), C = Math.min(t.detailWidth, M ? N : x), R = M ? S - t.gap - p : S + E + t.gap, _ = M ? S + E + t.gap : S - t.gap - C, ee = ((J = m.value) == null ? void 0 : J.offsetHeight) || 260, Z = ((ne = y.value) == null ? void 0 : ne.offsetHeight) || 420, G = Math.max($, Math.min(A - 8, k - ee - $)), te = Math.max($, Math.min(A - 8, k - Math.min(Z, k - $ * 2) - $));
      o.value = {
        left: `${Math.round(R)}px`,
        top: `${Math.round(G)}px`,
        width: `${Math.round(p)}px`,
        maxHeight: `${Math.round(k - $ * 2)}px`
      }, n.value = {
        left: `${Math.round(_)}px`,
        top: `${Math.round(te)}px`,
        width: `${Math.round(C)}px`,
        maxHeight: `${Math.round(k - $ * 2)}px`
      };
    }
    return W(
      () => [t.open, t.anchorEl, t.side],
      async () => {
        t.open && (await me(), i());
      },
      { flush: "post" }
    ), H(() => {
      window.addEventListener("resize", i, { passive: !0 });
    }), O(() => {
      window.removeEventListener("resize", i);
    }), r({ reposition: i }), (v, b) => (s(), d("div", {
      ref_key: "containerRef",
      ref: c,
      class: V(["d-flyout-layer", { "is-open": e.open }])
    }, [
      e.open ? (s(), d("div", {
        key: 0,
        class: V(["d-flyout-layout", [`is-${e.side}`, { "is-mobile": f.value }]]),
        onPointerenter: b[0] || (b[0] = (w) => u("pointerenter", w)),
        onPointerleave: b[1] || (b[1] = (w) => u("pointerleave", w))
      }, [
        v.$slots.grid ? (s(), d("div", {
          key: 0,
          ref_key: "gridRef",
          ref: m,
          class: "d-flyout-grid d-scroll",
          style: P(o.value)
        }, [
          T(v.$slots, "grid", {}, void 0, !0)
        ], 4)) : h("", !0),
        v.$slots.detail ? (s(), d("div", {
          key: 1,
          ref_key: "detailRef",
          ref: y,
          class: "d-flyout-detail d-scroll",
          style: P(n.value)
        }, [
          T(v.$slots, "detail", {}, void 0, !0)
        ], 4)) : h("", !0)
      ], 34)) : h("", !0)
    ], 2));
  }
}, xt = /* @__PURE__ */ L(kt, [["__scopeId", "data-v-38932bf8"]]), St = ["aria-label"], Mt = { class: "d-drawer-head" }, Ct = {
  key: 0,
  class: "d-eyebrow"
}, Tt = {
  key: 1,
  class: "d-heading d-drawer-title"
}, Vt = { class: "d-drawer-body" }, At = { class: "d-drawer-foot" }, Dt = {
  __name: "DestinyDrawer",
  props: {
    open: { type: Boolean, default: !1 },
    side: { type: String, default: "left" },
    // left | right
    eyebrow: { type: String, default: "" },
    title: { type: String, default: "" },
    width: { type: String, default: "min(340px, 86vw)" }
  },
  emits: ["close"],
  setup(e, { emit: r }) {
    const a = e, t = r, u = K();
    function c() {
      u.playSound("page"), t("close");
    }
    function m(y) {
      a.open && y.key === "Escape" && (y.stopPropagation(), c());
    }
    return H(() => window.addEventListener("keydown", m)), O(() => window.removeEventListener("keydown", m)), (y, f) => (s(), j(Q, {
      name: `d-drawer-${e.side}`
    }, {
      default: z(() => [
        e.open ? (s(), d("div", {
          key: 0,
          class: "d-drawer-wrap",
          role: "dialog",
          "aria-label": e.title || "侧边抽屉"
        }, [
          l("button", {
            type: "button",
            class: "d-drawer-scrim",
            "aria-label": "关闭抽屉",
            onClick: c
          }),
          l("aside", {
            class: V(["d-drawer d-scroll", `is-${e.side}`]),
            style: P({ width: e.width })
          }, [
            l("header", Mt, [
              e.eyebrow ? (s(), d("span", Ct, g(e.eyebrow), 1)) : h("", !0),
              e.title ? (s(), d("h2", Tt, g(e.title), 1)) : h("", !0)
            ]),
            l("div", Vt, [
              T(y.$slots, "default", {}, void 0, !0)
            ]),
            l("footer", At, [
              T(y.$slots, "footer", {}, () => [
                I(U, {
                  variant: "invert",
                  kbd: "Esc",
                  onClick: c
                }, {
                  default: z(() => [...f[0] || (f[0] = [
                    Y("返回", -1)
                  ])]),
                  _: 1
                })
              ], !0)
            ])
          ], 6)
        ], 8, St)) : h("", !0)
      ]),
      _: 3
    }, 8, ["name"]));
  }
}, Et = /* @__PURE__ */ L(Dt, [["__scopeId", "data-v-54c9a8a2"]]), Bt = ["aria-label"], Lt = {
  key: 0,
  class: "d-modal-sparks",
  "aria-hidden": "true"
}, Pt = { class: "d-modal-inner" }, Nt = { class: "d-modal-header" }, qt = {
  key: 0,
  class: "d-eyebrow"
}, Rt = { class: "d-heading d-modal-title" }, Ft = {
  key: 1,
  class: "d-modal-sub"
}, zt = { class: "d-modal-actions" }, Xt = { class: "d-modal-content" }, Yt = {
  key: 0,
  class: "d-modal-sidebar-wrap"
}, Ht = { class: "d-modal-sidebar d-scroll" }, Ot = {
  key: 0,
  class: "d-eyebrow"
}, Gt = {
  key: 1,
  class: "d-heading d-modal-sidebar-title"
}, It = {
  __name: "DestinyModalStage",
  props: {
    open: { type: Boolean, default: !1 },
    eyebrow: { type: String, default: "" },
    title: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    tone: { type: String, default: "equipment" },
    // equipment | solar | neutral
    sidebarOpen: { type: Boolean, default: !1 },
    sidebarTitle: { type: String, default: "" },
    sidebarEyebrow: { type: String, default: "" }
  },
  emits: ["close", "close-sidebar"],
  setup(e, { emit: r }) {
    const a = e, t = r, u = K();
    function c() {
      u.playSound("page"), t("close");
    }
    function m(y) {
      a.open && y.key === "Escape" && (y.stopPropagation(), a.sidebarOpen ? t("close-sidebar") : c());
    }
    return H(() => window.addEventListener("keydown", m)), O(() => window.removeEventListener("keydown", m)), (y, f) => (s(), j(Q, { name: "d-modal-fade" }, {
      default: z(() => [
        e.open ? (s(), d("section", {
          key: 0,
          class: V(["d-modal-stage d-scroll", `d-modal-stage--${e.tone}`]),
          role: "dialog",
          "aria-label": e.title || "详情检视"
        }, [
          f[4] || (f[4] = l("div", {
            class: "d-modal-atmo",
            "aria-hidden": "true"
          }, null, -1)),
          e.tone === "solar" ? (s(), d("div", Lt)) : h("", !0),
          l("div", Pt, [
            l("header", Nt, [
              l("div", null, [
                e.eyebrow ? (s(), d("span", qt, g(e.eyebrow), 1)) : h("", !0),
                l("h1", Rt, [
                  Y(g(e.title) + " ", 1),
                  T(y.$slots, "title-extra", {}, void 0, !0)
                ]),
                e.subtitle ? (s(), d("p", Ft, g(e.subtitle), 1)) : h("", !0)
              ]),
              l("div", zt, [
                T(y.$slots, "header-actions", {}, void 0, !0),
                I(U, {
                  variant: "invert",
                  kbd: "Esc",
                  onClick: c
                }, {
                  default: z(() => [...f[2] || (f[2] = [
                    Y("返回", -1)
                  ])]),
                  _: 1
                })
              ])
            ]),
            l("div", Xt, [
              T(y.$slots, "default", {}, void 0, !0)
            ])
          ]),
          I(Q, { name: "d-modal-side" }, {
            default: z(() => [
              e.sidebarOpen ? (s(), d("div", Yt, [
                l("button", {
                  type: "button",
                  class: "d-modal-sidebar-scrim",
                  "aria-label": "关闭侧栏",
                  onClick: f[0] || (f[0] = (o) => t("close-sidebar"))
                }),
                l("article", Ht, [
                  l("button", {
                    type: "button",
                    class: "d-modal-sidebar-close",
                    "aria-label": "关闭",
                    onClick: f[1] || (f[1] = (o) => t("close-sidebar"))
                  }, " × "),
                  e.sidebarEyebrow ? (s(), d("span", Ot, g(e.sidebarEyebrow), 1)) : h("", !0),
                  e.sidebarTitle ? (s(), d("h2", Gt, g(e.sidebarTitle), 1)) : h("", !0),
                  f[3] || (f[3] = l("div", { class: "d-modal-sidebar-rule" }, null, -1)),
                  T(y.$slots, "sidebar", {}, void 0, !0)
                ])
              ])) : h("", !0)
            ]),
            _: 3
          })
        ], 10, Bt)) : h("", !0)
      ]),
      _: 3
    }));
  }
}, Wt = /* @__PURE__ */ L(It, [["__scopeId", "data-v-d471c3c9"]]), Kt = { class: "d-matrix-label" }, jt = { class: "d-matrix-stack" }, Ut = ["title", "aria-label", "aria-pressed", "onClick", "onPointerenter", "onFocus"], Zt = ["innerHTML"], Jt = ["aria-expanded", "onClick", "onPointerenter"], Qt = { class: "d-node is-selected" }, _t = ["innerHTML"], en = { class: "d-matrix-label" }, tn = { class: "d-matrix-val" }, nn = {
  key: 0,
  class: "d-picker-pop",
  role: "menu"
}, an = { class: "d-picker-pop-head" }, on = ["onClick", "onPointerenter"], sn = ["innerHTML"], ln = { class: "d-picker-opt-copy" }, rn = { key: 0 }, dn = { key: 0 }, un = {
  __name: "DestinyNodeMatrix",
  props: {
    columns: {
      type: Array,
      required: !0
      // [{ key, label, options: [{ label, desc?, icon? }] }]
    },
    modelValue: {
      type: Array,
      required: !0
      // 每列当前选中的 option index
    },
    mode: { type: String, default: "columns" },
    // columns | picker
    shape: { type: String, default: "circle" },
    // circle | square | diamond
    tone: { type: String, default: "arc" }
    // arc | solar | neutral
  },
  emits: ["update:modelValue", "preview", "preview-end"],
  setup(e, { emit: r }) {
    const a = e, t = r, u = K(), c = D(-1);
    function m(f, o) {
      const n = a.modelValue.slice();
      n[f] = o, u.playSound("equip"), t("update:modelValue", n), c.value = -1;
    }
    function y(f) {
      u.playSound("select"), c.value = c.value === f ? -1 : f;
    }
    return (f, o) => (s(), d("div", {
      class: V(["d-matrix", [`d-matrix--${e.mode}`, `d-matrix--${e.shape}`, `d-matrix--${e.tone}`]])
    }, [
      e.mode === "columns" ? (s(!0), d(q, { key: 0 }, X(e.columns, (n, i) => (s(), d("div", {
        key: n.key || i,
        class: "d-matrix-col"
      }, [
        l("small", Kt, g(n.label), 1),
        l("div", jt, [
          (s(!0), d(q, null, X(n.options, (v, b) => (s(), d("button", {
            key: b,
            type: "button",
            class: V(["d-node", { "is-selected": e.modelValue[i] === b }]),
            title: v.label,
            "aria-label": `${n.label}：${v.label}`,
            "aria-pressed": e.modelValue[i] === b ? "true" : "false",
            onClick: (w) => m(i, b),
            onPointerenter: (w) => t("preview", { colIndex: i, optIndex: b, option: v }),
            onPointerleave: o[0] || (o[0] = (w) => t("preview-end")),
            onFocus: (w) => t("preview", { colIndex: i, optIndex: b, option: v }),
            onBlur: o[1] || (o[1] = (w) => t("preview-end"))
          }, [
            l("span", {
              class: "d-node-glyph",
              innerHTML: v.icon || "◈"
            }, null, 8, Zt)
          ], 42, Ut))), 128))
        ])
      ]))), 128)) : (s(!0), d(q, { key: 1 }, X(e.columns, (n, i) => {
        var v, b;
        return s(), d("div", {
          key: n.key || i,
          class: "d-matrix-picker-wrap"
        }, [
          l("button", {
            type: "button",
            class: V(["d-picker-trigger", { "is-open": c.value === i }]),
            "aria-expanded": c.value === i ? "true" : "false",
            onClick: (w) => y(i),
            onPointerenter: (w) => t("preview", {
              colIndex: i,
              optIndex: e.modelValue[i] || 0,
              option: n.options[e.modelValue[i] || 0]
            }),
            onPointerleave: o[2] || (o[2] = (w) => t("preview-end"))
          }, [
            l("span", Qt, [
              l("span", {
                class: "d-node-glyph",
                innerHTML: ((v = n.options[e.modelValue[i] || 0]) == null ? void 0 : v.icon) || "◈"
              }, null, 8, _t)
            ]),
            l("small", en, g(n.label), 1),
            l("small", tn, g((b = n.options[e.modelValue[i] || 0]) == null ? void 0 : b.label), 1)
          ], 42, Jt),
          c.value === i ? (s(), d("div", nn, [
            l("div", an, [
              l("span", null, g(n.label), 1),
              l("button", {
                type: "button",
                "aria-label": "关闭",
                onClick: o[3] || (o[3] = (w) => c.value = -1)
              }, "×")
            ]),
            (s(!0), d(q, null, X(n.options, (w, k) => (s(), d("button", {
              key: k,
              type: "button",
              class: V(["d-picker-opt", { "is-selected": e.modelValue[i] === k }]),
              onClick: (S) => m(i, k),
              onPointerenter: (S) => t("preview", { colIndex: i, optIndex: k, option: w }),
              onPointerleave: o[4] || (o[4] = (S) => t("preview-end"))
            }, [
              l("span", {
                class: "d-picker-opt-icon",
                innerHTML: w.icon || "◈"
              }, null, 8, sn),
              l("span", ln, [
                l("b", null, g(w.label), 1),
                w.desc ? (s(), d("small", rn, g(w.desc), 1)) : h("", !0)
              ]),
              e.modelValue[i] === k ? (s(), d("strong", dn, "✓")) : h("", !0)
            ], 42, on))), 128))
          ])) : h("", !0)
        ]);
      }), 128))
    ], 2));
  }
}, cn = /* @__PURE__ */ L(un, [["__scopeId", "data-v-6ccd607f"]]), fn = { class: "d-setting-row" }, mn = { class: "d-setting-meta" }, yn = { class: "d-setting-label" }, vn = {
  key: 0,
  class: "d-setting-desc"
}, pn = { class: "d-setting-control" }, hn = { class: "d-setting-value" }, bn = ["aria-pressed"], gn = { class: "d-range-track" }, wn = { class: "d-range-num d-tabular" }, $n = {
  __name: "DestinySettingRow",
  props: {
    label: { type: String, required: !0 },
    description: { type: String, default: "" },
    type: { type: String, default: "select" },
    // select | toggle | range | slot
    modelValue: { type: [String, Number, Boolean], default: "" },
    options: {
      type: Array,
      default: () => []
      // [{ label, value }] 或字符串数组
    },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    unit: { type: String, default: "" }
  },
  emits: ["update:modelValue", "change"],
  setup(e, { emit: r }) {
    const a = e, t = r, u = K();
    function c() {
      return a.options.map((n) => typeof n == "object" ? n : { label: String(n), value: n });
    }
    function m() {
      const i = c().find((v) => v.value === a.modelValue);
      return i ? i.label : String(a.modelValue);
    }
    function y(n) {
      const i = c();
      if (!i.length)
        return;
      const v = i.findIndex((w) => w.value === a.modelValue), b = i[((v < 0 ? 0 : v) + n + i.length) % i.length];
      u.playSound("select"), t("update:modelValue", b.value), t("change", b.value);
    }
    function f() {
      const n = !a.modelValue;
      u.playSound("select"), t("update:modelValue", n), t("change", n);
    }
    function o(n) {
      const i = Math.max(a.min, Math.min(a.max, Number(a.modelValue) + n * a.step));
      i !== Number(a.modelValue) && (u.playSound("select"), t("update:modelValue", i), t("change", i));
    }
    return (n, i) => (s(), d("div", fn, [
      l("div", mn, [
        l("span", yn, g(e.label), 1),
        e.description ? (s(), d("small", vn, g(e.description), 1)) : h("", !0)
      ]),
      l("div", pn, [
        e.type === "select" ? (s(), d(q, { key: 0 }, [
          l("button", {
            type: "button",
            class: "d-step-btn",
            "aria-label": "上一项",
            onClick: i[0] || (i[0] = (v) => y(-1))
          }, "◀"),
          l("span", hn, g(m()), 1),
          l("button", {
            type: "button",
            class: "d-step-btn",
            "aria-label": "下一项",
            onClick: i[1] || (i[1] = (v) => y(1))
          }, "▶")
        ], 64)) : e.type === "toggle" ? (s(), d("button", {
          key: 1,
          type: "button",
          class: V(["d-toggle-btn", { "is-on": e.modelValue }]),
          "aria-pressed": e.modelValue ? "true" : "false",
          onClick: f
        }, [
          l("span", null, g(e.modelValue ? "开" : "关"), 1)
        ], 10, bn)) : e.type === "range" ? (s(), d(q, { key: 2 }, [
          l("button", {
            type: "button",
            class: "d-step-btn",
            "aria-label": "减少",
            onClick: i[2] || (i[2] = (v) => o(-1))
          }, "−"),
          l("div", gn, [
            l("i", {
              style: P({
                width: `${Math.max(0, Math.min(100, (Number(e.modelValue) - e.min) / (e.max - e.min || 1) * 100))}%`
              })
            }, null, 4)
          ]),
          l("span", wn, g(e.modelValue) + g(e.unit), 1),
          l("button", {
            type: "button",
            class: "d-step-btn",
            "aria-label": "增加",
            onClick: i[3] || (i[3] = (v) => o(1))
          }, "+")
        ], 64)) : T(n.$slots, "default", {}, void 0, !0, 3)
      ])
    ]));
  }
}, kn = /* @__PURE__ */ L($n, [["__scopeId", "data-v-29c334bc"]]), xn = {
  DestinyShell: Ne,
  DestinyTopNav: He,
  DestinyNameplate: Qe,
  DestinyCursor: oe,
  DestinyArrival: se,
  DestinyButton: U,
  DestinyCard: st,
  DestinyStatBar: ft,
  DestinySlotTile: $t,
  DestinyFlyoutPanel: xt,
  DestinyDrawer: Et,
  DestinyModalStage: Wt,
  DestinyNodeMatrix: cn,
  DestinySettingRow: kn,
  DestinyToast: le
};
function Sn(e) {
  for (const [r, a] of Object.entries(xn))
    e.component(r, a);
}
const Cn = { install: Sn };
export {
  se as DestinyArrival,
  U as DestinyButton,
  st as DestinyCard,
  oe as DestinyCursor,
  Et as DestinyDrawer,
  xt as DestinyFlyoutPanel,
  Wt as DestinyModalStage,
  Qe as DestinyNameplate,
  cn as DestinyNodeMatrix,
  kn as DestinySettingRow,
  Ne as DestinyShell,
  $t as DestinySlotTile,
  ft as DestinyStatBar,
  le as DestinyToast,
  He as DestinyTopNav,
  Cn as default,
  Sn as install,
  ge as provideDestinyContext,
  ve as useDestinyAudio,
  K as useDestinyContext,
  he as useDestinyCursor,
  be as useDestinyParallax,
  xe as useHoldAction
};
