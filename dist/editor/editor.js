import { useId as ge, ref as w, onMounted as fe, watch as ve, onUnmounted as ue, openBlock as C, createElementBlock as L, createElementVNode as x, unref as ne, renderSlot as ce, inject as He, computed as oe, normalizeClass as ie, normalizeStyle as K, createCommentVNode as G, toDisplayString as Q, createTextVNode as Fe, Fragment as pe, renderList as he, createBlock as ye, resolveDynamicComponent as De, mergeProps as Le, createVNode as de, Teleport as Ae, Transition as Ce, withCtx as ke, withModifiers as Ie, nextTick as Me, withKeys as Re, useModel as ze, withDirectives as Be, vModelText as Ne, watchPostEffect as Xe } from "vue";
function We(e, l, a) {
  let f = 0, M;
  function y() {
    cancelAnimationFrame(f), f = 0, delete l.dataset.near;
  }
  function m(p) {
    M = p, !f && (f = requestAnimationFrame(() => {
      f = 0;
      const r = l.getBoundingClientRect(), s = Math.abs(M - r.left), b = Math.abs(M - r.right), d = Math.min(s, b) <= 72 ? s < b ? "left" : "right" : "";
      d !== (l.dataset.near || "") && (d ? l.dataset.near = d : delete l.dataset.near);
    }));
  }
  return e.addEventListener("pointermove", (p) => {
    p.pointerType === "touch" || p.buttons ? y() : m(p.clientX);
  }, { passive: !0, capture: !0, signal: a }), e.addEventListener("pointerleave", y, { signal: a }), window.addEventListener("blur", y, { signal: a }), window.addEventListener("message", (p) => {
    var s;
    if (((s = p.data) == null ? void 0 : s.type) !== "framenote-edge-pointer") return;
    const r = p.data.fraction;
    if (!(!Number.isFinite(r) || r < 0 || r > 1))
      for (const b of e.querySelectorAll("iframe:hover")) {
        if (b.contentWindow !== p.source || new URL(b.src || "about:blank", document.baseURI).origin !== p.origin) continue;
        const d = b.getBoundingClientRect();
        m(d.left + r * d.width);
        break;
      }
  }, { signal: a }), a.addEventListener("abort", y, { once: !0 }), y;
}
function Ye(e, { left: l, right: a, center: f, leftLabel: M = "左侧面板", rightLabel: y = "右侧面板" }) {
  const m = new AbortController(), { signal: p } = m, r = matchMedia("(max-width: 960px)"), s = /* @__PURE__ */ new Set(), b = [l, a], d = document.createElement("nav");
  d.className = "fn-panel-edges", d.setAttribute("aria-label", "侧面板"), e.classList.add("fn-workspace"), f.classList.add("fn-workspace-center");
  for (const [P, H] of b.entries()) {
    const I = P === 0 ? "left" : "right";
    H.classList.add("fn-workspace-" + I);
    const z = document.createElement("button");
    z.type = "button", z.className = "fn-panel-edge", z.dataset.panel = I, z.setAttribute("aria-label", P === 0 ? M : y), z.setAttribute("aria-controls", H.id), d.append(z);
  }
  f.prepend(d);
  const R = We(e, d, p);
  let g = !1;
  function O() {
    R();
    for (const [P, H] of b.entries()) {
      const I = d.children[P], z = !g && (r.matches ? e.dataset.drawer === H.id : !s.has(H.id));
      !z && !g && H.contains(document.activeElement) && I.focus({ preventScroll: !0 }), H.setAttribute("aria-hidden", String(!z)), I.setAttribute("aria-expanded", String(z)), I.title = (z ? "收起" : "展开") + I.getAttribute("aria-label");
    }
  }
  function E() {
    e.dataset.drawer && (e.dataset.drawer = "", O());
  }
  function $() {
    e.dataset.drawer = "", O();
  }
  return r.addEventListener("change", $, { signal: p }), $(), d.addEventListener("click", (P) => {
    const H = P.target.closest("button");
    if (!H) return;
    const I = H.getAttribute("aria-controls");
    r.matches ? e.dataset.drawer = e.dataset.drawer === I ? "" : I : s.has(I) ? s.delete(I) : s.add(I), O();
  }, { signal: p }), f.addEventListener("click", (P) => {
    d.contains(P.target) || E();
  }, { signal: p }), e.addEventListener("keydown", (P) => {
    P.key === "Escape" && !P.defaultPrevented && E();
  }, { signal: p }), {
    controls: d,
    closeDrawer: E,
    setHidden(P) {
      g = P, d.hidden = g, $();
    },
    destroy() {
      m.abort(), d.remove(), delete e.dataset.drawer, e.classList.remove("fn-workspace"), f.classList.remove("fn-workspace-center");
      for (const P of b)
        P.classList.remove("fn-workspace-left", "fn-workspace-right"), P.removeAttribute("aria-hidden");
    }
  };
}
const qe = ["id"], Ue = ["id"], Qt = {
  __name: "Workspace",
  props: {
    leftLabel: { type: String, default: "左侧面板" },
    rightLabel: { type: String, default: "右侧面板" },
    hidePanels: Boolean
  },
  setup(e, { expose: l }) {
    const a = e, f = ge(), M = w(null), y = w(null), m = w(null), p = w(null);
    let r;
    return fe(() => {
      r = Ye(M.value, {
        left: y.value,
        center: p.value,
        right: m.value,
        leftLabel: a.leftLabel,
        rightLabel: a.rightLabel
      }), r.setHidden(a.hidePanels);
    }), ve(() => a.hidePanels, (s) => r == null ? void 0 : r.setHidden(s)), ue(() => r == null ? void 0 : r.destroy()), l({ closeDrawer: () => r == null ? void 0 : r.closeDrawer() }), (s, b) => (C(), L("div", {
      ref_key: "root",
      ref: M,
      class: "fn-ui fn-workspace"
    }, [
      x("div", {
        id: ne(f) + "-left",
        ref_key: "left",
        ref: y,
        class: "fn-workspace-left"
      }, [
        ce(s.$slots, "left")
      ], 8, qe),
      x("div", {
        ref_key: "center",
        ref: p,
        class: "fn-workspace-center"
      }, [
        ce(s.$slots, "default")
      ], 512),
      x("div", {
        id: ne(f) + "-right",
        ref_key: "right",
        ref: m,
        class: "fn-workspace-right"
      }, [
        ce(s.$slots, "right")
      ], 8, Ue)
    ], 512));
  }
}, je = Symbol("destiny-ui-context");
function Ke() {
  const e = He(je, null);
  if (e)
    return e;
  const l = w(!1), a = w("pc");
  return {
    cursorMode: a,
    setCursorMode(f) {
      a.value = f;
    },
    cycleCursorMode() {
      const f = ["pc", "ring", "native"];
      return a.value = f[(f.indexOf(a.value) + 1) % f.length], a.value;
    },
    muted: l,
    toggleMute() {
      l.value = !l.value;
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
function Ge(e = {}) {
  const l = e.duration ?? 950, a = w(!1), f = w(0);
  let M = 0, y = 0;
  function m() {
    var s;
    a.value && (a.value = !1, f.value = 0, M && (cancelAnimationFrame(M), M = 0), (s = e.onCancel) == null || s.call(e));
  }
  function p(s) {
    var R;
    if (!a.value)
      return;
    const b = s - y, d = Math.min(1, b / l);
    if (f.value = d, d >= 1) {
      a.value = !1, f.value = 0, M = 0, (R = e.onComplete) == null || R.call(e);
      return;
    }
    M = requestAnimationFrame(p);
  }
  function r() {
    var s;
    a.value || (a.value = !0, f.value = 0, y = performance.now(), (s = e.onStart) == null || s.call(e), M = requestAnimationFrame(p));
  }
  return ue(m), {
    charging: a,
    progress: f,
    start: r,
    cancel: m
  };
}
const Se = (e, l) => {
  const a = e.__vccOpts || e;
  for (const [f, M] of l)
    a[f] = M;
  return a;
}, Je = ["type", "disabled", "aria-pressed"], Ze = { class: "d-btn-content" }, Qe = {
  key: 0,
  class: "d-btn-kbd"
}, et = {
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
  setup(e, { emit: l }) {
    const a = e, f = l, M = Ke(), y = oe(() => a.holdDuration > 0), m = Ge({
      duration: a.holdDuration || 950,
      onStart() {
        M.startChargeSound((a.holdDuration || 950) / 1e3);
      },
      onCancel() {
        M.stopChargeSound(), f("hold-cancel");
      },
      onComplete() {
        M.stopChargeSound(), f("hold-complete");
      }
    });
    function p(b) {
      a.disabled || y.value || (a.sound && M.playSound(a.sound), f("click", b));
    }
    function r(b) {
      a.disabled || !y.value || b.button !== 0 && b.pointerType === "mouse" || (b.preventDefault(), m.start());
    }
    function s() {
      y.value && m.cancel();
    }
    return (b, d) => (C(), L("button", {
      type: e.type,
      class: ie(["d-btn", [
        `d-btn--${e.variant}`,
        `d-btn--${e.size}`,
        {
          "is-active": e.active,
          "is-block": e.block,
          "is-charging": ne(m).charging.value
        }
      ]]),
      disabled: e.disabled,
      "aria-pressed": e.active ? "true" : void 0,
      onClick: p,
      onPointerdown: r,
      onPointerup: s,
      onPointerleave: s,
      onPointercancel: s
    }, [
      y.value ? (C(), L("span", {
        key: 0,
        class: "d-btn-charge-bar",
        style: K({ transform: `scaleX(${ne(m).progress.value})` }),
        "aria-hidden": "true"
      }, null, 4)) : G("", !0),
      y.value ? (C(), L("span", {
        key: 1,
        class: "d-btn-charge-fill",
        style: K({ transform: `scaleX(${ne(m).progress.value})` }),
        "aria-hidden": "true"
      }, null, 4)) : G("", !0),
      x("span", Ze, [
        e.kbd ? (C(), L("kbd", Qe, Q(e.kbd), 1)) : G("", !0),
        ce(b.$slots, "default", {}, void 0, !0)
      ])
    ], 42, Je));
  }
}, ea = /* @__PURE__ */ Se(et, [["__scopeId", "data-v-64e64e1b"]]), tt = "data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2064%2064'%3e%3ctitle%3eFrameNote%3c/title%3e%3cg%20fill='%23ae8750'%3e%3cpath%20d='M6%2015%2017%204h40l-8%209H21l-6%206v7h27l-8%209H15v16l-9%209z'/%3e%3cpath%20d='m49%2021%209-10v33L42%2060H22l8-9h8V39h11z'/%3e%3c/g%3e%3c/svg%3e", at = { class: "fn-lockup" }, nt = {
  __name: "BrandLockup",
  setup(e) {
    return (l, a) => (C(), L("span", at, [
      x("span", {
        class: "fn-mark",
        style: K({ "--mark": "url(" + JSON.stringify(ne(tt)) + ")" }),
        "aria-hidden": "true"
      }, null, 4),
      a[0] || (a[0] = x("span", { class: "fn-word" }, [
        Fe("Frame"),
        x("span", null, "Note")
      ], -1))
    ]));
  }
}, ta = /* @__PURE__ */ Se(nt, [["__scopeId", "data-v-228ad16d"]]), ot = ["width", "height", "stroke-width"], rt = {
  __name: "UiIcon",
  props: {
    name: { type: String, required: !0 },
    size: { type: [Number, String], default: 15 },
    strokeWidth: { type: [Number, String], default: 1.65 }
  },
  setup(e) {
    const l = {
      "mouse-pointer-2": [
        [
          "path",
          {
            d: "M13.97 15.76a3 3 0 0 1 1.8-1.8l5.71-2.08a1 1 0 0 0-.1-1.8l-17-7a1 1 0 0 0-1.3 1.3l7 17a1 1 0 0 0 1.86-.04z"
          }
        ]
      ],
      "square-dashed": [
        ["path", { d: "M5 3a2 2 0 0 0-2 2" }],
        ["path", { d: "M19 3a2 2 0 0 1 2 2" }],
        ["path", { d: "M21 19a2 2 0 0 1-2 2" }],
        ["path", { d: "M5 21a2 2 0 0 1-2-2" }],
        ["path", { d: "M9 3h1" }],
        ["path", { d: "M9 21h1" }],
        ["path", { d: "M14 3h1" }],
        ["path", { d: "M14 21h1" }],
        ["path", { d: "M3 9v1" }],
        ["path", { d: "M21 9v1" }],
        ["path", { d: "M3 14v1" }],
        ["path", { d: "M21 14v1" }]
      ],
      "undo-2": [
        ["path", { d: "M9 14 4 9l5-5" }],
        ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" }]
      ],
      "redo-2": [
        ["path", { d: "m15 14 5-5-5-5" }],
        ["path", { d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13" }]
      ],
      "panel-left": [
        ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
        ["path", { d: "M9 3v18" }]
      ],
      "panel-right": [
        ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
        ["path", { d: "M15 3v18" }]
      ],
      play: [
        [
          "path",
          {
            d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"
          }
        ]
      ],
      "corner-up-left": [
        ["path", { d: "M20 20v-7a4 4 0 0 0-4-4H4" }],
        ["path", { d: "M9 14 4 9l5-5" }]
      ],
      frame: [
        ["line", { x1: "22", x2: "2", y1: "6", y2: "6" }],
        ["line", { x1: "22", x2: "2", y1: "18", y2: "18" }],
        ["line", { x1: "6", x2: "6", y1: "2", y2: "22" }],
        ["line", { x1: "18", x2: "18", y1: "2", y2: "22" }]
      ],
      "app-window": [
        ["rect", { x: "2", y: "4", width: "20", height: "16", rx: "2" }],
        ["path", { d: "M14 4v4" }],
        ["path", { d: "M18 4v4" }],
        ["path", { d: "M2 8h20" }]
      ],
      type: [
        ["path", { d: "M12 4v16" }],
        ["path", { d: "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" }],
        ["path", { d: "M9 20h6" }]
      ],
      "heading-1": [
        ["path", { d: "M4 12h8" }],
        ["path", { d: "M4 18V6" }],
        ["path", { d: "M12 18V6" }],
        ["path", { d: "m17 12 3-2v8" }]
      ],
      pilcrow: [
        ["path", { d: "M13 4v16" }],
        ["path", { d: "M17 4v16" }],
        ["path", { d: "M19 4H9.5a4.5 4.5 0 0 0 0 9H13" }]
      ],
      image: [
        ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2" }],
        ["circle", { cx: "9", cy: "9", r: "2" }],
        ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" }]
      ],
      "arrow-up-right": [
        ["path", { d: "M7 7h10v10" }],
        ["path", { d: "M7 17 17 7" }]
      ],
      "layout-grid": [
        ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1" }],
        ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1" }],
        ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1" }],
        ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1" }]
      ],
      eye: [
        [
          "path",
          {
            d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"
          }
        ],
        ["circle", { cx: "12", cy: "12", r: "3" }]
      ],
      "eye-off": [
        ["path", { d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49" }],
        ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242" }],
        [
          "path",
          {
            d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"
          }
        ],
        ["path", { d: "m2 2 20 20" }]
      ],
      "chevron-down": [["path", { d: "m6 9 6 6 6-6" }]],
      check: [["path", { d: "M20 6 9 17l-5-5" }]],
      minus: [["path", { d: "M5 12h14" }]],
      plus: [
        ["path", { d: "M5 12h14" }],
        ["path", { d: "M12 5v14" }]
      ],
      "folder-open": [
        [
          "path",
          {
            d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"
          }
        ]
      ],
      "folder-plus": [
        ["path", { d: "M12 10v6" }],
        ["path", { d: "M9 13h6" }],
        [
          "path",
          {
            d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
          }
        ]
      ],
      "link-2": [
        ["path", { d: "M9 17H7A5 5 0 0 1 7 7h2" }],
        ["path", { d: "M15 7h2a5 5 0 1 1 0 10h-2" }],
        ["line", { x1: "8", x2: "16", y1: "12", y2: "12" }]
      ],
      download: [
        ["path", { d: "M12 15V3" }],
        ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }],
        ["path", { d: "m7 10 5 5 5-5" }]
      ],
      sun: [
        ["circle", { cx: "12", cy: "12", r: "4" }],
        ["path", { d: "M12 2v2" }],
        ["path", { d: "M12 20v2" }],
        ["path", { d: "m4.93 4.93 1.41 1.41" }],
        ["path", { d: "m17.66 17.66 1.41 1.41" }],
        ["path", { d: "M2 12h2" }],
        ["path", { d: "M20 12h2" }],
        ["path", { d: "m6.34 17.66-1.41 1.41" }],
        ["path", { d: "m19.07 4.93-1.41 1.41" }]
      ],
      moon: [
        [
          "path",
          {
            d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
          }
        ]
      ],
      "trash-2": [
        ["path", { d: "M10 11v6" }],
        ["path", { d: "M14 11v6" }],
        ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }],
        ["path", { d: "M3 6h18" }],
        ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]
      ],
      copy: [
        ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" }],
        ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]
      ],
      hand: [
        ["path", { d: "M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2" }],
        ["path", { d: "M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2" }],
        ["path", { d: "M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8" }],
        [
          "path",
          {
            d: "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"
          }
        ]
      ],
      "maximize-2": [
        ["path", { d: "M15 3h6v6" }],
        ["path", { d: "m21 3-7 7" }],
        ["path", { d: "m3 21 7-7" }],
        ["path", { d: "M9 21H3v-6" }]
      ],
      "refresh-cw": [
        ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" }],
        ["path", { d: "M21 3v5h-5" }],
        ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" }],
        ["path", { d: "M8 16H3v5" }]
      ],
      "arrow-left": [
        ["path", { d: "m12 19-7-7 7-7" }],
        ["path", { d: "M19 12H5" }]
      ],
      "arrow-right": [
        ["path", { d: "M5 12h14" }],
        ["path", { d: "m12 5 7 7-7 7" }]
      ],
      search: [
        ["path", { d: "m21 21-4.34-4.34" }],
        ["circle", { cx: "11", cy: "11", r: "8" }]
      ],
      x: [
        ["path", { d: "M18 6 6 18" }],
        ["path", { d: "m6 6 12 12" }]
      ],
      crosshair: [
        ["circle", { cx: "12", cy: "12", r: "10" }],
        ["line", { x1: "22", x2: "18", y1: "12", y2: "12" }],
        ["line", { x1: "6", x2: "2", y1: "12", y2: "12" }],
        ["line", { x1: "12", x2: "12", y1: "6", y2: "2" }],
        ["line", { x1: "12", x2: "12", y1: "22", y2: "18" }]
      ],
      "sliders-horizontal": [
        ["path", { d: "M10 5H3" }],
        ["path", { d: "M12 19H3" }],
        ["path", { d: "M14 3v4" }],
        ["path", { d: "M16 17v4" }],
        ["path", { d: "M21 12h-9" }],
        ["path", { d: "M21 19h-5" }],
        ["path", { d: "M21 5h-7" }],
        ["path", { d: "M8 10v4" }],
        ["path", { d: "M8 12H3" }]
      ]
    }, a = e, f = oe(() => l[a.name] || []);
    return (M, y) => (C(), L("svg", {
      class: "ui-icon",
      width: e.size,
      height: e.size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": e.strokeWidth,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    }, [
      (C(!0), L(pe, null, he(f.value, ([m, p], r) => (C(), ye(De(m), Le({ key: r }, { ref_for: !0 }, p), null, 16))), 128))
    ], 8, ot));
  }
}, we = /* @__PURE__ */ Se(rt, [["__scopeId", "data-v-995377a6"]]), it = { class: "form-select" }, lt = ["id"], st = ["disabled", "id", "aria-expanded", "aria-controls", "aria-label", "aria-labelledby"], ct = ["id"], ut = ["id", "aria-label", "aria-labelledby", "aria-activedescendant"], dt = ["id", "aria-selected", "onPointermove", "onClick"], aa = {
  __name: "FormSelect",
  props: {
    label: String,
    ariaLabel: String,
    triggerId: String,
    disabled: Boolean,
    modelValue: String,
    options: { type: Array, default: () => [] }
  },
  emits: ["update:modelValue"],
  setup(e, { emit: l }) {
    const a = e, f = l, M = ge(), y = oe(() => a.triggerId || M), m = w(null), p = w(null), r = w(!1), s = w(0), b = w({});
    let d = !1;
    const R = oe(() => a.options.find((n) => n.value === a.modelValue));
    function g(n) {
      if (!r.value || !m.value || (n == null ? void 0 : n.target) === p.value) return;
      const t = m.value.getBoundingClientRect(), c = Math.min(innerWidth - 16, Math.max(t.width, 160)), u = innerHeight - t.bottom - 10, S = t.top - 10, h = u < Math.min(200, a.options.length * 38) && S > u;
      b.value = {
        left: Math.max(8, Math.min(t.left, innerWidth - c - 8)) + "px",
        width: c + "px",
        maxHeight: Math.max(40, h ? S : u) + "px",
        top: h ? "auto" : t.bottom + 5 + "px",
        bottom: h ? innerHeight - t.top + 5 + "px" : "auto"
      };
    }
    function O() {
      const n = p.value;
      if (!(!n || typeof n.showPopover != "function"))
        try {
          n.matches(":popover-open") || n.showPopover();
        } catch {
        }
    }
    function E() {
      const n = p.value;
      if (!(!n || typeof n.hidePopover != "function"))
        try {
          n.matches(":popover-open") && n.hidePopover();
        } catch {
        }
    }
    async function $() {
      var n;
      !a.options.length || a.disabled || (s.value = Math.max(
        0,
        a.options.findIndex((t) => t.value === a.modelValue)
      ), r.value = !0, g(), await Me(), O(), g(), (n = p.value) == null || n.focus({ preventScroll: !0 }), te());
    }
    function P(n = !1) {
      var t;
      r.value && (E(), r.value = !1, n && ((t = m.value) == null || t.focus({ preventScroll: !0 })));
    }
    function H() {
      r.value && (d = !0, queueMicrotask(() => {
        d = !1;
      }));
    }
    function I() {
      r.value ? P(!0) : $();
    }
    function z(n) {
      var t, c;
      d || (t = p.value) != null && t.contains(n.relatedTarget) || (c = m.value) != null && c.contains(n.relatedTarget) || P();
    }
    function j(n) {
      var u;
      const t = a.options[n];
      E(), r.value = !1;
      const c = document.activeElement;
      t && f("update:modelValue", t.value), (document.activeElement === c || document.activeElement === document.body) && ((u = m.value) == null || u.focus({ preventScroll: !0 }));
    }
    function te() {
      var n, t;
      (t = (n = p.value) == null ? void 0 : n.children[s.value]) == null || t.scrollIntoView({ block: "nearest" });
    }
    function V(n) {
      if (!r.value) {
        ["ArrowDown", "ArrowUp"].includes(n.key) && (n.preventDefault(), $());
        return;
      }
      if (n.key === "Tab") {
        P(!0);
        return;
      }
      if (n.key === "Escape") {
        n.preventDefault(), n.stopPropagation(), P(!0);
        return;
      }
      if (n.key === "Enter" || n.key === " ") {
        n.preventDefault(), n.stopPropagation(), j(s.value);
        return;
      }
      const t = a.options.length;
      if (n.key === "Home") s.value = 0;
      else if (n.key === "End") s.value = t - 1;
      else if (n.key === "ArrowDown") s.value = (s.value + 1) % t;
      else if (n.key === "ArrowUp") s.value = (s.value + t - 1) % t;
      else return;
      n.preventDefault(), te();
    }
    function k(n) {
      var t, c;
      r.value && !((t = m.value) != null && t.contains(n.target)) && !((c = p.value) != null && c.contains(n.target)) && P();
    }
    return fe(() => {
      document.addEventListener("pointerdown", k, !0), window.addEventListener("resize", g), document.addEventListener("scroll", g, !0);
    }), ue(() => {
      E(), document.removeEventListener("pointerdown", k, !0), window.removeEventListener("resize", g), document.removeEventListener("scroll", g, !0);
    }), (n, t) => {
      var c, u;
      return C(), L("div", it, [
        e.label ? (C(), L("span", {
          key: 0,
          id: y.value + "-label",
          class: "control-label"
        }, Q(e.label), 9, lt)) : G("", !0),
        x("button", {
          ref_key: "trigger",
          ref: m,
          disabled: e.disabled || !e.options.length,
          type: "button",
          class: "select-trigger",
          id: y.value,
          "aria-haspopup": "listbox",
          "aria-expanded": r.value,
          "aria-controls": r.value ? y.value + "-list" : void 0,
          "aria-label": e.label ? void 0 : e.ariaLabel,
          "aria-labelledby": e.label ? y.value + "-label " + y.value + "-value" : void 0,
          onPointerdown: H,
          onClick: I,
          onKeydown: V
        }, [
          x("span", {
            id: y.value + "-value"
          }, Q((c = R.value) == null ? void 0 : c.label), 9, ct),
          de(we, {
            name: "chevron-down",
            size: 14,
            "stroke-width": 1.7,
            class: "select-chevron"
          })
        ], 40, st),
        r.value || m.value ? (C(), ye(Ae, {
          key: 1,
          to: ((u = m.value) == null ? void 0 : u.closest(".fn-ui")) || "body"
        }, [
          de(Ce, { name: "menu" }, {
            default: ke(() => [
              r.value ? (C(), L("div", {
                key: 0,
                ref_key: "list",
                ref: p,
                class: "select-list",
                popover: "manual",
                id: y.value + "-list",
                role: "listbox",
                tabindex: "-1",
                "aria-label": e.label ? void 0 : e.ariaLabel,
                "aria-labelledby": e.label ? y.value + "-label" : void 0,
                "aria-activedescendant": y.value + "-" + s.value,
                style: K(b.value),
                onKeydown: V,
                onFocusout: z
              }, [
                (C(!0), L(pe, null, he(e.options, (S, h) => (C(), L("div", {
                  key: S.value,
                  id: y.value + "-" + h,
                  role: "option",
                  "aria-selected": S.value === e.modelValue,
                  class: ie({ highlight: s.value === h }),
                  onPointermove: (X) => s.value = h,
                  onPointerdown: t[0] || (t[0] = Ie(() => {
                  }, ["prevent"])),
                  onClick: (X) => j(h)
                }, [
                  Fe(Q(S.label), 1),
                  S.value === e.modelValue ? (C(), ye(we, {
                    key: 0,
                    name: "check",
                    size: 13,
                    "stroke-width": 1.9,
                    class: "option-check"
                  })) : G("", !0)
                ], 42, dt))), 128))
              ], 44, ut)) : G("", !0)
            ]),
            _: 1
          })
        ], 8, ["to"])) : G("", !0)
      ]);
    };
  }
}, ft = { class: "form-range" }, pt = { class: "range-head" }, ht = ["for"], mt = ["for"], vt = { class: "range-controls" }, yt = ["id", "min", "max", "value"], na = {
  __name: "FormRange",
  props: {
    label: String,
    modelValue: Number,
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    stepSize: { type: Number, default: 5 },
    unit: { type: String, default: "%" }
  },
  emits: ["update:modelValue", "input", "commit", "end"],
  setup(e, { emit: l }) {
    const a = e, f = l, M = ge(), y = oe(() => {
      const r = a.max - a.min || 1;
      return `${(a.modelValue - a.min) / r * 100}%`;
    });
    function m(r) {
      f("update:modelValue", r.target.valueAsNumber), f("input", r.target.valueAsNumber, r.target);
    }
    function p(r) {
      const s = Math.min(a.max, Math.max(a.min, a.modelValue + r));
      f("update:modelValue", s), f("commit", s);
    }
    return (r, s) => (C(), L("div", ft, [
      x("div", pt, [
        x("label", { for: ne(M) }, Q(e.label), 9, ht),
        x("output", { for: ne(M) }, Q(e.modelValue) + Q(e.unit), 9, mt)
      ]),
      x("div", vt, [
        x("button", {
          type: "button",
          "aria-label": "减少",
          onClick: s[0] || (s[0] = (b) => p(-e.stepSize))
        }, [
          de(we, {
            name: "minus",
            size: 12,
            "stroke-width": 1.8
          })
        ]),
        x("input", {
          id: ne(M),
          type: "range",
          min: e.min,
          max: e.max,
          step: "1",
          value: e.modelValue,
          style: K({ "--filled": y.value }),
          onInput: m,
          onChange: s[1] || (s[1] = (b) => f("end"))
        }, null, 44, yt),
        x("button", {
          type: "button",
          "aria-label": "增加",
          onClick: s[2] || (s[2] = (b) => p(e.stepSize))
        }, [
          de(we, {
            name: "plus",
            size: 12,
            "stroke-width": 1.8
          })
        ])
      ])
    ]));
  }
}, gt = ["aria-expanded", "aria-controls"], bt = ["aria-label", "value"], xt = ["id"], Mt = { class: "color-readout" }, wt = ["value"], kt = { class: "color-rgb" }, St = {
  class: "color-swatches",
  role: "group",
  "aria-label": "预设色板"
}, $t = ["title", "aria-label", "aria-pressed", "onClick"], oa = {
  __name: "FormColor",
  props: {
    modelValue: { type: String, default: "#352f27" },
    ariaLabel: { type: String, default: "颜色" },
    compact: Boolean
  },
  emits: ["update:modelValue", "input", "end"],
  setup(e, { emit: l }) {
    const a = e, f = l, M = [
      { hex: "#f3eee3", name: "宣纸白" },
      { hex: "#352f27", name: "焦茶墨" },
      { hex: "#62594d", name: "陶釉褐" },
      { hex: "#e8c98a", name: "土命金" },
      { hex: "#bd4f63", name: "山茶绯" },
      { hex: "#528299", name: "冰影青" },
      { hex: "#7d6099", name: "虚空紫" },
      { hex: "#16191d", name: "深空黑" }
    ], y = ge(), m = w(null), p = w(null), r = w(null), s = w(null), b = w(null), d = w(!1), R = w({}), g = w(34), O = w(27), E = w(21), $ = w("#352F27");
    let P = !1, H = null;
    function I(i, v, F) {
      return Math.max(v, Math.min(F, i));
    }
    function z(i) {
      if (typeof i != "string") return null;
      const v = i.trim().replace(/^#/, "");
      return /^[0-9a-fA-F]{3}$/.test(v) ? "#" + v.split("").map((F) => F + F).join("").toLowerCase() : /^[0-9a-fA-F]{6}$/.test(v) ? "#" + v.toLowerCase() : null;
    }
    function j(i) {
      const v = (z(i) || "#352f27").slice(1);
      return {
        r: parseInt(v.slice(0, 2), 16),
        g: parseInt(v.slice(2, 4), 16),
        b: parseInt(v.slice(4, 6), 16)
      };
    }
    function te(i, v, F) {
      return "#" + [i, v, F].map((B) => I(Math.round(B), 0, 255).toString(16).padStart(2, "0")).join("");
    }
    function V(i, v, F) {
      const B = i / 255, J = v / 255, N = F / 255, q = Math.max(B, J, N), me = Math.min(B, J, N), ae = q - me;
      let Z = 0;
      ae !== 0 && (q === B ? Z = (J - N) / ae % 6 : q === J ? Z = (N - B) / ae + 2 : Z = (B - J) / ae + 4, Z *= 60, Z < 0 && (Z += 360));
      const le = q === 0 ? 0 : ae / q * 100, Ve = q * 100;
      return { h: Z, s: le, v: Ve };
    }
    function k(i, v, F) {
      const B = v / 100, J = F / 100, N = J * B, q = N * (1 - Math.abs(i / 60 % 2 - 1)), me = J - N;
      let ae = 0, Z = 0, le = 0;
      return i < 60 ? [ae, Z, le] = [N, q, 0] : i < 120 ? [ae, Z, le] = [q, N, 0] : i < 180 ? [ae, Z, le] = [0, N, q] : i < 240 ? [ae, Z, le] = [0, q, N] : i < 300 ? [ae, Z, le] = [q, 0, N] : [ae, Z, le] = [N, 0, q], {
        r: Math.round((ae + me) * 255),
        g: Math.round((Z + me) * 255),
        b: Math.round((le + me) * 255)
      };
    }
    function n(i) {
      const v = z(i);
      if (!v) return;
      $.value = v.toUpperCase();
      const { r: F, g: B, b: J } = j(v), N = V(F, B, J);
      N.s > 0.5 && N.v > 0.5 && (g.value = N.h), O.value = N.s, E.value = N.v;
    }
    ve(
      () => a.modelValue,
      (i) => {
        !H && z($.value) !== i && n(i);
      },
      { immediate: !0 }
    );
    const t = oe(() => k(g.value, O.value, E.value)), c = oe(() => te(t.value.r, t.value.g, t.value.b)), u = oe(() => {
      const i = k(g.value, 100, 100);
      return `rgb(${i.r}, ${i.g}, ${i.b})`;
    });
    function S(i, v) {
      $.value = i.toUpperCase(), f("update:modelValue", i), f("input", i, v || m.value);
    }
    function h() {
      const { r: i, g: v, b: F } = k(g.value, O.value, E.value);
      S(te(i, v, F), r.value || m.value);
    }
    function X() {
      if (!d.value || !m.value) return;
      const i = m.value.getBoundingClientRect(), v = Math.min(innerWidth - 16, 236), F = 258, B = innerHeight - i.bottom - 10, J = i.top - 10, N = B < F && J > B, q = I(i.right - v, 8, innerWidth - v - 8);
      R.value = {
        left: `${Math.round(q)}px`,
        width: `${Math.round(v)}px`,
        top: N ? "auto" : `${Math.round(i.bottom + 6)}px`,
        bottom: N ? `${Math.round(innerHeight - i.top + 6)}px` : "auto"
      };
    }
    async function U() {
      var i;
      n(a.modelValue), d.value = !0, X(), await Me(), (i = r.value) == null || i.focus({ preventScroll: !0 });
    }
    function Y(i = !1) {
      var v;
      d.value && (d.value = !1, H = null, f("end"), i && ((v = p.value) == null || v.focus({ preventScroll: !0 })));
    }
    function o() {
      d.value && (P = !0, queueMicrotask(() => {
        P = !1;
      }));
    }
    function A() {
      d.value ? Y(!0) : U();
    }
    function T(i) {
      var v, F;
      P || H || (v = r.value) != null && v.contains(i.relatedTarget) || (F = m.value) != null && F.contains(i.relatedTarget) || Y();
    }
    function _(i) {
      i.key === "Escape" && (i.preventDefault(), i.stopPropagation(), Y(!0));
    }
    function re(i) {
      var F;
      const v = (F = s.value) == null ? void 0 : F.getBoundingClientRect();
      !v || !v.width || !v.height || (O.value = I((i.clientX - v.left) / v.width * 100, 0, 100), E.value = I((1 - (i.clientY - v.top) / v.height) * 100, 0, 100), h());
    }
    function ee(i) {
      var F;
      const v = (F = b.value) == null ? void 0 : F.getBoundingClientRect();
      !v || !v.width || (g.value = I((i.clientX - v.left) / v.width * 360, 0, 359.9), h());
    }
    function D(i) {
      var v;
      i.button === 0 && (H = "sv", (v = s.value) == null || v.setPointerCapture(i.pointerId), re(i));
    }
    function W(i) {
      var v;
      i.button === 0 && (H = "hue", (v = b.value) == null || v.setPointerCapture(i.pointerId), ee(i));
    }
    function Oe(i) {
      H === "sv" ? re(i) : H === "hue" && ee(i);
    }
    function be(i) {
      var F;
      if (!H) return;
      const v = H === "sv" ? s.value : b.value;
      (F = v == null ? void 0 : v.hasPointerCapture) != null && F.call(v, i.pointerId) && v.releasePointerCapture(i.pointerId), H = null, f("end");
    }
    function Te(i) {
      n(i), S(i, null), f("end");
    }
    function Pe(i) {
      const v = i.target.value;
      $.value = v;
      const F = z(v);
      if (F) {
        const { r: B, g: J, b: N } = j(F), q = V(B, J, N);
        q.s > 0.5 && q.v > 0.5 && (g.value = q.h), O.value = q.s, E.value = q.v, f("update:modelValue", F), f("input", F, i.target);
      }
    }
    function xe() {
      $.value = c.value.toUpperCase(), f("end");
    }
    function _e(i) {
      var v, F;
      d.value && ((v = m.value) != null && v.contains(i.target) || (F = r.value) != null && F.contains(i.target) || Y());
    }
    return fe(() => {
      document.addEventListener("pointerdown", _e, !0), window.addEventListener("resize", X), document.addEventListener("scroll", X, !0);
    }), ue(() => {
      document.removeEventListener("pointerdown", _e, !0), window.removeEventListener("resize", X), document.removeEventListener("scroll", X, !0);
    }), (i, v) => {
      var F;
      return C(), L("span", {
        ref_key: "root",
        ref: m,
        class: ie(["color-field form-color", { compact: e.compact, expanded: d.value }])
      }, [
        x("button", {
          ref_key: "trigger",
          ref: p,
          type: "button",
          class: "color-swatch-btn",
          "aria-label": "打开调色盘",
          "aria-expanded": d.value,
          "aria-controls": d.value ? ne(y) + "-palette" : void 0,
          onPointerdown: o,
          onClick: A
        }, [
          x("i", {
            style: K({ backgroundColor: c.value })
          }, null, 4)
        ], 40, gt),
        x("input", {
          type: "text",
          class: "color-hex-input",
          "aria-label": e.ariaLabel,
          value: $.value,
          maxlength: "7",
          spellcheck: "false",
          onInput: Pe,
          onBlur: xe,
          onKeydown: Re(xe, ["enter"])
        }, null, 40, bt),
        d.value || p.value ? (C(), ye(Ae, {
          key: 0,
          to: ((F = p.value) == null ? void 0 : F.closest(".fn-ui")) || "body"
        }, [
          de(Ce, { name: "menu" }, {
            default: ke(() => [
              d.value ? (C(), L("div", {
                key: 0,
                ref_key: "panel",
                ref: r,
                id: ne(y) + "-palette",
                class: "color-popover",
                role: "dialog",
                "aria-label": "调色盘",
                tabindex: "-1",
                style: K(R.value),
                onKeydown: _,
                onFocusout: T
              }, [
                x("div", {
                  ref_key: "svBoard",
                  ref: s,
                  class: "color-sv",
                  style: K({ "--hue": u.value }),
                  onPointerdown: D,
                  onPointermove: Oe,
                  onPointerup: be,
                  onPointercancel: be
                }, [
                  x("span", {
                    class: "color-reticle",
                    style: K({ left: O.value + "%", top: 100 - E.value + "%" }),
                    "aria-hidden": "true"
                  }, null, 4)
                ], 36),
                x("div", {
                  ref_key: "hueBar",
                  ref: b,
                  class: "color-hue",
                  onPointerdown: W,
                  onPointermove: Oe,
                  onPointerup: be,
                  onPointercancel: be
                }, [
                  x("span", {
                    class: "color-hue-thumb",
                    style: K({ left: g.value / 360 * 100 + "%" }),
                    "aria-hidden": "true"
                  }, null, 4)
                ], 544),
                x("div", Mt, [
                  x("span", {
                    class: "color-chip",
                    style: K({ backgroundColor: c.value })
                  }, null, 4),
                  x("input", {
                    type: "text",
                    class: "color-pop-hex",
                    "aria-label": "十六进制色值",
                    value: $.value,
                    maxlength: "7",
                    spellcheck: "false",
                    onInput: Pe,
                    onBlur: xe,
                    onKeydown: Re(xe, ["enter"])
                  }, null, 40, wt),
                  x("span", kt, Q(t.value.r) + ", " + Q(t.value.g) + ", " + Q(t.value.b), 1)
                ]),
                x("div", St, [
                  (C(), L(pe, null, he(M, (B) => x("button", {
                    key: B.hex,
                    type: "button",
                    class: "swatch-tile",
                    title: B.name + " " + B.hex.toUpperCase(),
                    "aria-label": B.name,
                    "aria-pressed": c.value === B.hex,
                    style: K({ backgroundColor: B.hex }),
                    onClick: (J) => Te(B.hex)
                  }, null, 12, $t)), 64))
                ])
              ], 44, xt)) : G("", !0)
            ]),
            _: 1
          })
        ], 8, ["to"])) : G("", !0)
      ], 2);
    };
  }
}, Ct = ["aria-checked"], ra = {
  __name: "FormToggle",
  props: { label: String, modelValue: Boolean },
  emits: ["update:modelValue"],
  setup(e) {
    return (l, a) => (C(), L("button", {
      class: "form-toggle",
      type: "button",
      role: "switch",
      "aria-checked": e.modelValue,
      onClick: a[0] || (a[0] = (f) => l.$emit("update:modelValue", !e.modelValue))
    }, [
      x("span", null, Q(e.label), 1),
      a[1] || (a[1] = x("i", { "aria-hidden": "true" }, [
        x("b")
      ], -1))
    ], 8, Ct));
  }
}, ia = {
  __name: "FormInput",
  props: {
    modelValue: { type: String, default: "" },
    modelModifiers: {}
  },
  emits: ["update:modelValue"],
  setup(e) {
    const l = ze(e, "modelValue");
    return (a, f) => Be((C(), L("input", {
      "onUpdate:modelValue": f[0] || (f[0] = (M) => l.value = M),
      type: "text",
      class: "fn-text-input"
    }, null, 512)), [
      [Ne, l.value]
    ]);
  }
}, Ot = ["rows", "value", "placeholder"], la = /* @__PURE__ */ Object.assign({ inheritAttrs: !1 }, {
  __name: "FormTextarea",
  props: {
    modelValue: { type: String, default: "" },
    rows: { type: [Number, String], default: 2 },
    placeholder: { type: String, default: "" },
    minHeight: { type: Number, default: 46 },
    maxHeight: { type: Number, default: 360 }
  },
  emits: ["update:modelValue", "input"],
  setup(e, { emit: l }) {
    const a = e, f = l;
    function M(O) {
      f("update:modelValue", O.target.value), f("input", O.target.value, O.target);
    }
    const y = w(null), m = w(null), p = w(!1);
    let r = 0, s = 0;
    function b(O) {
      O.button !== 0 || !y.value || (O.preventDefault(), r = O.clientY, s = y.value.getBoundingClientRect().height, p.value = !0, O.currentTarget.setPointerCapture(O.pointerId));
    }
    function d(O) {
      if (!p.value) return;
      const E = Math.max(a.minHeight, Math.min(a.maxHeight, s + (O.clientY - r)));
      m.value = `${Math.round(E)}px`;
    }
    function R(O) {
      var E, $;
      p.value && (($ = (E = O.currentTarget).hasPointerCapture) != null && $.call(E, O.pointerId) && O.currentTarget.releasePointerCapture(O.pointerId), p.value = !1);
    }
    function g() {
      m.value = null;
    }
    return (O, E) => (C(), L("div", {
      class: ie(["textarea-shell", { resizing: p.value }])
    }, [
      x("textarea", Le({
        ref_key: "area",
        ref: y
      }, O.$attrs, {
        rows: e.rows,
        value: e.modelValue,
        placeholder: e.placeholder,
        style: m.value ? { height: m.value } : void 0,
        onInput: M
      }), null, 16, Ot),
      x("span", {
        class: "textarea-resizer",
        "data-resize-axis": "y",
        "aria-hidden": "true",
        title: "上下拖拽调整高度（双击重置）",
        onPointerdown: b,
        onPointermove: d,
        onPointerup: R,
        onPointercancel: R,
        onDblclick: g
      }, [...E[0] || (E[0] = [
        x("svg", {
          viewBox: "0 0 12 12",
          width: "12",
          height: "12",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "1.2"
        }, [
          x("path", {
            d: "M9.5 3.5L3.5 9.5M9.5 7.5L7.5 9.5",
            "stroke-linecap": "round"
          })
        ], -1)
      ])], 32)
    ], 2));
  }
}), Ee = 28, se = 3, Pt = {
  __name: "OverlayScroll",
  props: {
    both: Boolean,
    viewportClass: { type: String, default: "" },
    contentClass: { type: String, default: "" }
  },
  setup(e) {
    const l = e, a = w(null), f = w(null), M = w(!1), y = w(!1), m = w(0), p = w(0), r = w(0), s = w(0), b = w(!1), d = w(null);
    let R = 0, g = null, O = 0, E = 0;
    function $() {
      const V = a.value;
      if (!V) return;
      const k = V.clientHeight, n = V.scrollHeight, t = n - k;
      if (t > 1) {
        const c = Math.max(0, k - se * 2), u = Math.max(Ee, Math.min(c, k / n * c)), S = Math.max(0, c - u);
        M.value = !0, m.value = u, p.value = se + V.scrollTop / t * S;
      } else
        M.value = !1, m.value = 0, p.value = se;
      if (l.both) {
        const c = V.clientWidth, u = V.scrollWidth, S = u - c;
        if (S > 1) {
          const h = Math.max(0, c - se * 2 - (M.value ? 8 : 0)), X = Math.max(Ee, Math.min(h, c / u * h)), U = Math.max(0, h - X);
          y.value = !0, r.value = X, s.value = se + V.scrollLeft / S * U;
        } else
          y.value = !1, r.value = 0, s.value = se;
      }
    }
    function P() {
      b.value = !0, clearTimeout(R), R = setTimeout(() => {
        d.value || (b.value = !1);
      }, 1e3);
    }
    function H() {
      $(), P();
    }
    function I(V, k) {
      k.button !== 0 || !a.value || (k.preventDefault(), k.stopPropagation(), d.value = V, b.value = !0, clearTimeout(R), O = V === "y" ? k.clientY : k.clientX, E = V === "y" ? a.value.scrollTop : a.value.scrollLeft, k.currentTarget.setPointerCapture(k.pointerId));
    }
    function z(V, k) {
      if (d.value !== V || !a.value) return;
      const n = a.value;
      if (V === "y") {
        const t = Math.max(1, n.clientHeight - se * 2 - m.value), c = Math.max(0, n.scrollHeight - n.clientHeight);
        n.scrollTop = E + (k.clientY - O) / t * c;
      } else {
        const t = Math.max(1, n.clientWidth - se * 2 - (M.value ? 8 : 0) - r.value), c = Math.max(0, n.scrollWidth - n.clientWidth);
        n.scrollLeft = E + (k.clientX - O) / t * c;
      }
    }
    function j(V) {
      var k, n;
      d.value && ((n = (k = V.currentTarget).hasPointerCapture) != null && n.call(k, V.pointerId) && V.currentTarget.releasePointerCapture(V.pointerId), d.value = null, P());
    }
    function te(V, k) {
      const n = a.value;
      if (!n || k.target !== k.currentTarget) return;
      const t = k.currentTarget.getBoundingClientRect();
      if (V === "y") {
        const c = (k.clientY - t.top - m.value / 2) / Math.max(1, t.height - m.value);
        n.scrollTo({
          top: Math.max(0, Math.min(1, c)) * (n.scrollHeight - n.clientHeight),
          behavior: "smooth"
        });
      } else {
        const c = (k.clientX - t.left - r.value / 2) / Math.max(1, t.width - r.value);
        n.scrollTo({
          left: Math.max(0, Math.min(1, c)) * (n.scrollWidth - n.clientWidth),
          behavior: "smooth"
        });
      }
    }
    return fe(() => {
      $(), g = new ResizeObserver($), a.value && g.observe(a.value), f.value && g.observe(f.value);
    }), ue(() => {
      g == null || g.disconnect(), clearTimeout(R);
    }), (V, k) => (C(), L("div", {
      class: ie(["os-host", { "os-active": b.value, "os-dragging": !!d.value, "os-both": e.both }])
    }, [
      x("div", {
        ref_key: "viewport",
        ref: a,
        class: ie(["os-viewport", [e.viewportClass, { "os-viewport-both": e.both }]]),
        onScrollPassive: H
      }, [
        x("div", {
          ref_key: "content",
          ref: f,
          class: ie(["os-content", e.contentClass])
        }, [
          ce(V.$slots, "default")
        ], 2)
      ], 34),
      M.value ? (C(), L("div", {
        key: 0,
        class: "os-track os-track-y",
        "aria-hidden": "true",
        onPointerdown: k[2] || (k[2] = (n) => te("y", n))
      }, [
        x("span", {
          class: ie(["os-thumb os-thumb-y", { dragging: d.value === "y" }]),
          "data-resize-axis": "y",
          style: K({ height: m.value + "px", transform: `translate3d(0,${p.value}px,0)` }),
          onPointerdown: k[0] || (k[0] = (n) => I("y", n)),
          onPointermove: k[1] || (k[1] = (n) => z("y", n)),
          onPointerup: j,
          onPointercancel: j
        }, null, 38)
      ], 32)) : G("", !0),
      e.both && y.value ? (C(), L("div", {
        key: 1,
        class: "os-track os-track-x",
        "aria-hidden": "true",
        onPointerdown: k[5] || (k[5] = (n) => te("x", n))
      }, [
        x("span", {
          class: ie(["os-thumb os-thumb-x", { dragging: d.value === "x" }]),
          "data-resize-axis": "x",
          style: K({ width: r.value + "px", transform: `translate3d(${s.value}px,0,0)` }),
          onPointerdown: k[3] || (k[3] = (n) => I("x", n)),
          onPointermove: k[4] || (k[4] = (n) => z("x", n)),
          onPointerup: j,
          onPointercancel: j
        }, null, 38)
      ], 32)) : G("", !0)
    ], 2));
  }
}, $e = {
  idle: {
    label: "常态",
    radius: 10.5,
    echoRadius: 14.4,
    echoOpacity: 0.3,
    mistOpacity: 0.22,
    coreRadius: 0.95,
    coreOpacity: 0.48,
    dots: []
  },
  pointer: {
    label: "可点击",
    radius: 8.2,
    echoRadius: 13.2,
    echoOpacity: 0.56,
    mistOpacity: 0.32,
    coreRadius: 1.65,
    coreOpacity: 1,
    dots: []
  },
  drag: {
    label: "拖拽",
    radius: 7,
    echoRadius: 10.6,
    echoOpacity: 0,
    mistOpacity: 0.24,
    coreRadius: 1,
    coreOpacity: 0.72,
    dots: [
      { x: -12.6, y: 0, r: 1.35, o: 1 },
      { x: 12.6, y: 0, r: 1.35, o: 1 }
    ]
  },
  text: {
    label: "文本",
    radius: 4.5,
    echoRadius: 9,
    echoOpacity: 0,
    mistOpacity: 0.18,
    coreRadius: 0.95,
    coreOpacity: 0.75,
    dots: [
      { x: 0, y: -12.2, r: 1.25, o: 0.95 },
      { x: 0, y: 12.2, r: 1.25, o: 0.95 },
      { x: 0, y: -8.4, r: 0.95, o: 0.78 },
      { x: 0, y: 8.4, r: 0.95, o: 0.78 }
    ]
  },
  disabled: {
    label: "禁用",
    radius: 8.8,
    echoRadius: 11.4,
    echoOpacity: 0,
    mistOpacity: 0.08,
    coreRadius: 1.1,
    coreOpacity: 0.86,
    dots: [
      { x: -4.2, y: 4.2, r: 1.15, o: 0.92 },
      { x: 4.2, y: -4.2, r: 1.15, o: 0.92 }
    ]
  },
  cross: {
    label: "框选",
    radius: 7.4,
    echoRadius: 11.6,
    echoOpacity: 0,
    mistOpacity: 0.2,
    coreRadius: 1.1,
    coreOpacity: 1,
    dots: [
      { x: -12.8, y: 0, r: 1.3, o: 1 },
      { x: 12.8, y: 0, r: 1.3, o: 1 },
      { x: 0, y: -12.8, r: 1.3, o: 1 },
      { x: 0, y: 12.8, r: 1.3, o: 1 }
    ]
  }
}, sa = Object.entries($e).map(([e, { label: l }]) => ({ value: e, label: l })), _t = ["data-glyph", "data-axis"], Rt = { class: "echo-motion" }, Et = ["r", "opacity"], Ft = ["r", "opacity"], Lt = ["r"], At = { class: "constellation" }, Tt = ["r", "opacity", "fill"], Vt = ["r"], Ht = ["r"], Dt = ["r", "opacity"], It = { class: "dots-motion" }, zt = ["cx", "cy", "r", "opacity"], Bt = 220, Nt = {
  __name: "CursorGlyph",
  props: {
    kind: { type: String, default: "idle" },
    axis: { type: String, default: "x" },
    pressed: Boolean,
    size: { type: Number, default: 0 },
    echoX: { type: Number, default: 0 },
    echoY: { type: Number, default: 0 }
  },
  setup(e) {
    const l = e, a = `fn-cursor-mist-${ge()}`, f = typeof window < "u" ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: !1 }, M = w(0), y = w(!1);
    let m = 0, p = 0, r = 0;
    function s(t) {
      return $e[t] || $e.idle;
    }
    function b(t, c) {
      const u = s(t), S = t === "drag" && c === "y";
      return u.dots.map((h) => {
        const X = S ? -h.y : h.x, U = S ? h.x : h.y;
        return {
          angle: Math.atan2(U, X),
          dist: Math.hypot(X, U),
          r: h.r,
          opacity: h.o
        };
      });
    }
    function d(t, c) {
      let u = (c - t) % (Math.PI * 2);
      return u > Math.PI && (u -= Math.PI * 2), u < -Math.PI && (u += Math.PI * 2), u;
    }
    function R(t) {
      return 1 - Math.pow(1 - t, 3.2);
    }
    function g(t, c, u) {
      return t + (c - t) * u;
    }
    function O(t, c) {
      const u = t.length, S = c.length;
      if (Math.min(u, S) === 0) return { pairs: [], extraPrev: t, extraNext: c };
      const X = (T, _) => Math.abs(d(T.angle, _.angle)) * 10 + Math.abs(T.dist - _.dist) * 0.35;
      let U = 1 / 0, Y = [];
      if (u <= S) {
        const T = new Array(S).fill(!1), _ = [], re = (ee, D) => {
          if (!(D >= U)) {
            if (ee === u) {
              U = D, Y = _.slice();
              return;
            }
            for (let W = 0; W < S; W++)
              T[W] || (T[W] = !0, _.push([ee, W]), re(ee + 1, D + X(t[ee], c[W])), _.pop(), T[W] = !1);
          }
        };
        re(0, 0);
      } else {
        const T = new Array(u).fill(!1), _ = [], re = (ee, D) => {
          if (!(D >= U)) {
            if (ee === S) {
              U = D, Y = _.slice();
              return;
            }
            for (let W = 0; W < u; W++)
              T[W] || (T[W] = !0, _.push([W, ee]), re(ee + 1, D + X(t[W], c[ee])), _.pop(), T[W] = !1);
          }
        };
        re(0, 0);
      }
      const o = new Set(Y.map(([T]) => T)), A = new Set(Y.map(([, T]) => T));
      return {
        pairs: Y.map(([T, _]) => [t[T], c[_]]),
        extraPrev: t.filter((T, _) => !o.has(_)),
        extraNext: c.filter((T, _) => !A.has(_))
      };
    }
    const E = s(l.kind), $ = w({
      radius: E.radius,
      mistOpacity: E.mistOpacity,
      coreRadius: E.coreRadius,
      coreOpacity: E.coreOpacity,
      echoRadius: E.echoOpacity > 0 ? E.echoRadius : E.radius,
      echoOpacity: E.echoOpacity
    }), P = w(
      b(l.kind, l.axis).map((t) => ({
        id: ++m,
        angle: t.angle,
        dist: t.dist,
        r: t.r,
        opacity: t.opacity,
        exiting: !1
      }))
    );
    let H = null, I = [];
    function z(t, c) {
      cancelAnimationFrame(p), p = 0, y.value = !1;
      const u = s(t);
      $.value = {
        radius: u.radius,
        mistOpacity: u.mistOpacity,
        coreRadius: u.coreRadius,
        coreOpacity: u.coreOpacity,
        echoRadius: u.echoOpacity > 0 ? u.echoRadius : u.radius,
        echoOpacity: u.echoOpacity
      }, P.value = b(t, c).map((S) => ({
        id: ++m,
        angle: S.angle,
        dist: S.dist,
        r: S.r,
        opacity: S.opacity,
        exiting: !1
      }));
    }
    function j(t) {
      const c = Math.min(1, (t - r) / Bt), u = R(c);
      if (H) {
        const h = H;
        $.value = {
          radius: g(h.fromRadius, h.toRadius, u),
          mistOpacity: g(h.fromMist, h.toMist, u),
          coreRadius: g(h.fromCoreR, h.toCoreR, u),
          coreOpacity: g(h.fromCoreO, h.toCoreO, u),
          echoRadius: g(h.fromEchoR, h.toEchoR, u),
          echoOpacity: g(h.fromEchoO, h.toEchoO, u)
        };
      }
      const S = [];
      for (const h of I) {
        let X = g(h.fromAngle, h.toAngle, u), U = g(h.fromDist, h.toDist, u), Y = g(h.fromR, h.toR, u), o = g(h.fromO, h.toO, u);
        if (h.mode === "from-center") {
          const A = Math.min(1, c / 0.32), T = R(Math.max(0, (c - 0.1) / 0.9));
          U = g(0, h.toDist, T), Y = g(0, h.toR, R(A)), o = g(0, h.toO, A);
        } else if (h.mode === "to-center") {
          const A = R(Math.min(1, c / 0.86)), T = Math.max(0, (c - 0.58) / 0.42);
          U = g(h.fromDist, 0, A), Y = g(h.fromR, 0, T), o = g(h.fromO, 0, T);
        } else if (h.mode === "spawn") {
          const A = R(Math.max(0, (c - 0.08) / 0.92));
          Y = g(0, h.toR, A), o = g(0, h.toO, A);
        } else if (h.mode === "despawn") {
          const A = R(Math.min(1, c / 0.72));
          Y = g(h.fromR, 0, A), o = g(h.fromO, 0, A);
        }
        (c < 1 || !h.exiting) && S.push({
          id: h.id,
          angle: X,
          dist: U,
          r: Y,
          opacity: o,
          exiting: h.exiting
        });
      }
      P.value = S, c < 1 ? p = requestAnimationFrame(j) : (p = 0, y.value = !1);
    }
    function te(t, c) {
      if (f.matches) {
        z(t, c);
        return;
      }
      const u = $.value, S = s(t), h = u.echoOpacity > 0.01, X = S.echoOpacity > 0, U = h ? u.echoRadius : u.radius, Y = X ? S.echoRadius : S.radius;
      H = {
        fromRadius: u.radius,
        toRadius: S.radius,
        fromMist: u.mistOpacity,
        toMist: S.mistOpacity,
        fromCoreR: u.coreRadius,
        toCoreR: S.coreRadius,
        fromCoreO: u.coreOpacity,
        toCoreO: S.coreOpacity,
        fromEchoR: U,
        toEchoR: Y,
        fromEchoO: h ? u.echoOpacity : 0,
        toEchoO: S.echoOpacity
      };
      const o = P.value.filter((_) => !_.exiting && _.opacity > 0.01 && _.r > 0.01), A = b(t, c), T = [];
      if (o.length === 0 && A.length > 0)
        for (const _ of A)
          T.push({
            id: ++m,
            mode: "from-center",
            exiting: !1,
            fromAngle: _.angle,
            toAngle: _.angle,
            fromDist: 0,
            toDist: _.dist,
            fromR: 0,
            toR: _.r,
            fromO: 0,
            toO: _.opacity
          });
      else if (o.length > 0 && A.length === 0)
        for (const _ of o)
          T.push({
            id: _.id,
            mode: "to-center",
            exiting: !0,
            fromAngle: _.angle,
            toAngle: _.angle,
            fromDist: _.dist,
            toDist: 0,
            fromR: _.r,
            toR: 0,
            fromO: _.opacity,
            toO: 0
          });
      else if (o.length > 0 && A.length > 0) {
        const { pairs: _, extraPrev: re, extraNext: ee } = O(o, A);
        for (const [D, W] of _)
          T.push({
            id: D.id,
            mode: "orbit",
            exiting: !1,
            fromAngle: D.angle,
            toAngle: D.angle + d(D.angle, W.angle),
            fromDist: D.dist,
            toDist: W.dist,
            fromR: D.r,
            toR: W.r,
            fromO: D.opacity,
            toO: W.opacity
          });
        for (const D of ee)
          T.push({
            id: ++m,
            mode: "spawn",
            exiting: !1,
            fromAngle: D.angle,
            toAngle: D.angle,
            fromDist: D.dist,
            toDist: D.dist,
            fromR: 0,
            toR: D.r,
            fromO: 0,
            toO: D.opacity
          });
        for (const D of re)
          T.push({
            id: D.id,
            mode: "despawn",
            exiting: !0,
            fromAngle: D.angle,
            toAngle: D.angle,
            fromDist: D.dist,
            toDist: D.dist,
            fromR: D.r,
            toR: 0,
            fromO: D.opacity,
            toO: 0
          });
      }
      I = T, cancelAnimationFrame(p), y.value = !0, r = performance.now(), p = requestAnimationFrame(j);
    }
    ve(
      () => [l.kind, l.axis],
      ([t, c]) => {
        te(t, c);
      }
    ), ve(
      () => l.pressed,
      (t, c) => {
        t && !c && (M.value += 1);
      }
    ), ue(() => {
      cancelAnimationFrame(p);
    });
    const V = oe(
      () => P.value.map((t) => ({
        id: t.id,
        cx: (22 + Math.cos(t.angle) * t.dist).toFixed(2),
        cy: (22 + Math.sin(t.angle) * t.dist).toFixed(2),
        r: Math.max(0, t.r).toFixed(2),
        opacity: Math.max(0, Math.min(1, t.opacity)).toFixed(3)
      }))
    ), k = oe(() => {
      const c = { "--sw": (l.size > 0 ? Math.pow(22 / l.size, 0.55) : 1).toFixed(3) };
      if (l.size > 0) {
        const u = `${l.size * 2}px`;
        c.width = u, c.height = u;
      }
      return c;
    }), n = oe(() => ({
      transform: `translate(${l.echoX.toFixed(2)}px, ${l.echoY.toFixed(2)}px)`
    }));
    return (t, c) => (C(), L("svg", {
      viewBox: "0 0 44 44",
      "aria-hidden": "true",
      class: ie(["cursor-glyph", [`is-${e.kind}`, { pressed: e.pressed, "is-vertical": e.axis === "y", "is-morphing": y.value }]]),
      "data-glyph": e.kind,
      "data-axis": e.axis,
      style: K(k.value)
    }, [
      x("defs", null, [
        x("radialGradient", {
          id: a,
          cx: "50%",
          cy: "50%",
          r: "50%"
        }, [...c[0] || (c[0] = [
          x("stop", {
            offset: "0%",
            "stop-color": "#fffef9",
            "stop-opacity": "0.6"
          }, null, -1),
          x("stop", {
            offset: "68%",
            "stop-color": "#fffef9",
            "stop-opacity": "0.2"
          }, null, -1),
          x("stop", {
            offset: "100%",
            "stop-color": "#fffef9",
            "stop-opacity": "0.04"
          }, null, -1)
        ])])
      ]),
      $.value.echoOpacity > 4e-3 ? (C(), L("g", {
        key: 0,
        class: "echo-drift",
        style: K(n.value)
      }, [
        x("g", Rt, [
          x("circle", {
            class: "echo-rim",
            cx: "22",
            cy: "22",
            r: $.value.echoRadius.toFixed(2),
            opacity: $.value.echoOpacity.toFixed(3)
          }, null, 8, Et),
          x("circle", {
            class: "echo-line",
            cx: "22",
            cy: "22",
            r: $.value.echoRadius.toFixed(2),
            opacity: $.value.echoOpacity.toFixed(3)
          }, null, 8, Ft)
        ])
      ], 4)) : G("", !0),
      M.value > 0 ? (C(), L("circle", {
        key: M.value,
        class: "ripple-ring",
        cx: "22",
        cy: "22",
        r: $.value.radius.toFixed(2)
      }, null, 8, Lt)) : G("", !0),
      x("g", At, [
        x("circle", {
          class: "mist-fill",
          cx: "22",
          cy: "22",
          r: $.value.radius.toFixed(2),
          opacity: $.value.mistOpacity.toFixed(3),
          fill: `url(#${a})`
        }, null, 8, Tt),
        x("circle", {
          class: "orbit primary-rim",
          cx: "22",
          cy: "22",
          r: $.value.radius.toFixed(2)
        }, null, 8, Vt),
        x("circle", {
          class: "orbit primary-line",
          cx: "22",
          cy: "22",
          r: $.value.radius.toFixed(2)
        }, null, 8, Ht),
        x("circle", {
          class: "core-dot",
          cx: "22",
          cy: "22",
          r: $.value.coreRadius.toFixed(2),
          opacity: $.value.coreOpacity.toFixed(3)
        }, null, 8, Dt),
        x("g", It, [
          (C(!0), L(pe, null, he(V.value, (u) => (C(), L("circle", {
            key: u.id,
            class: "dot",
            cx: u.cx,
            cy: u.cy,
            r: u.r,
            opacity: u.opacity
          }, null, 8, zt))), 128))
        ])
      ])
    ], 14, _t));
  }
}, Xt = /* @__PURE__ */ Se(Nt, [["__scopeId", "data-v-c624b7dd"]]), ca = {
  __name: "RingCursor",
  props: {
    crossSurface: String,
    selectSurface: String,
    dragSurface: String,
    passthroughSurface: String,
    global: Boolean,
    size: { type: Number, default: 28 }
  },
  setup(e) {
    const l = e, a = w(null), f = w("idle"), M = w("x"), y = w(!1), m = w(0), p = w(0), r = window.matchMedia("(any-pointer: fine)"), s = window.matchMedia("(prefers-reduced-motion: reduce)");
    let b, d = null, R = null, g = null, O = "x", E = 0, $ = 0, P = null;
    function H(o, A) {
      return Math.max(-A, Math.min(A, o));
    }
    function I() {
      const o = a.value;
      if (!(!o || typeof o.showPopover != "function"))
        try {
          o.matches(":popover-open") && o.hidePopover(), o.showPopover();
        } catch {
        }
    }
    function z() {
      const o = a.value;
      if (!(!o || typeof o.showPopover != "function"))
        try {
          o.matches(":popover-open") || o.showPopover();
        } catch {
        }
    }
    function j() {
      cancelAnimationFrame($), $ = 0, m.value = 0, p.value = 0;
    }
    function te() {
      if ($ = 0, !d || !R || s.matches) {
        j();
        return;
      }
      R[0] += (d[0] - R[0]) * 0.24, R[1] += (d[1] - R[1]) * 0.24;
      const o = R[0] - d[0], A = R[1] - d[1];
      if (Math.hypot(o, A) < 0.06) {
        R[0] = d[0], R[1] = d[1], m.value = 0, p.value = 0;
        return;
      }
      m.value = H(o * 0.36, 3.4), p.value = H(A * 0.36, 3.4), $ = requestAnimationFrame(te);
    }
    function V(o) {
      if (!o || o.nodeType !== 1) return "idle";
      const A = o.closest("[data-cursor-sample]");
      return A ? A.dataset.cursorSample : o.closest(":disabled,[aria-disabled=true]") ? "disabled" : o.closest("[data-resize-axis],.color-hue,input[type=range],[draggable=true],.scroll-track,.scroll-track i") || l.dragSurface && o.closest(l.dragSurface) ? "drag" : o.closest(".color-sv") || l.crossSurface && o.closest(l.crossSurface) ? "cross" : o.closest(
        "textarea,input:not([type]),input[type=text],input[type=url],input[type=search],input[type=number],[contenteditable=true]"
      ) ? "text" : l.selectSurface && o.closest(l.selectSurface) || o.closest(
        "button,a[href],summary,input,select,label[for],label:has(input[type=checkbox]),[role=option],[role=menuitem],[role=tab]"
      ) ? "pointer" : "idle";
    }
    function k(o) {
      var T, _;
      const A = (T = o == null ? void 0 : o.closest) == null ? void 0 : T.call(o, "[data-resize-axis]");
      return A ? A.dataset.resizeAxis || "x" : (_ = o == null ? void 0 : o.closest) != null && _.call(o, ".scroll-track.y") ? "y" : "x";
    }
    function n(o) {
      f.value = g === "cross" || g === "drag" ? g : V(o), M.value = g === "drag" ? O : f.value === "drag" ? k(o) : "x", y.value = g === f.value && ["pointer", "drag", "cross"].includes(g);
    }
    function t() {
      g = null, O = "x", M.value = "x", y.value = !1, d = null, R = null, j(), b == null || b.classList.remove("fn-ring");
    }
    function c(o) {
      return !o || o.nodeType !== 1 || l.passthroughSurface && o.closest(l.passthroughSurface) ? !1 : l.global ? !0 : !!(b != null && b.contains(o));
    }
    function u(o) {
      if (o.pointerType !== "mouse" || !r.matches || !c(o.target)) {
        d && t();
        return;
      }
      const A = !d;
      d = [o.clientX, o.clientY], A || !R || s.matches ? (R = [o.clientX, o.clientY], m.value = 0, p.value = 0) : $ || ($ = requestAnimationFrame(te)), o.type === "pointerdown" && o.button === 0 && (g = V(o.target), O = k(o.target)), o.buttons & 1 || (g = null, O = "x"), a.value.style.transform = `translate3d(${o.clientX}px,${o.clientY}px,0)`, n(o.target), b == null || b.classList.add("fn-ring"), z();
    }
    function S() {
      cancelAnimationFrame(E), d && (E = requestAnimationFrame(() => {
        d && n(document.elementFromPoint(...d));
      }));
    }
    Xe(() => {
      l.crossSurface, l.selectSurface, l.dragSurface, l.passthroughSurface, S();
    });
    function h(o) {
      o.key === "Escape" && (g = null), S();
    }
    function X(o) {
      o.relatedTarget || t();
    }
    function U() {
      s.matches && j();
    }
    function Y(o) {
      o.target !== a.value && o.newState === "open" && I();
    }
    return fe(() => {
      b = l.global ? document.documentElement : a.value.closest(".fn-ui") || document.documentElement, l.global && (P = new MutationObserver((o) => {
        for (const A of o)
          A.target.tagName === "DIALOG" && A.target.hasAttribute("open") && I();
      }), P.observe(document.body, { attributes: !0, attributeFilter: ["open"], subtree: !0 }), document.addEventListener("toggle", Y, !0));
      for (const o of ["pointermove", "pointerdown", "pointerup", "pointerover"])
        document.addEventListener(o, u, !0);
      document.addEventListener("pointerout", X), document.addEventListener("pointercancel", t), document.addEventListener("keydown", h), document.addEventListener("scroll", S, !0), window.addEventListener("blur", t), r.addEventListener("change", t), s.addEventListener("change", U);
    }), ue(() => {
      P == null || P.disconnect(), document.removeEventListener("toggle", Y, !0);
      for (const o of ["pointermove", "pointerdown", "pointerup", "pointerover"])
        document.removeEventListener(o, u, !0);
      document.removeEventListener("pointerout", X), document.removeEventListener("pointercancel", t), document.removeEventListener("keydown", h), document.removeEventListener("scroll", S, !0), window.removeEventListener("blur", t), r.removeEventListener("change", t), s.removeEventListener("change", U), cancelAnimationFrame(E), j(), t();
    }), (o, A) => (C(), L("div", {
      ref_key: "ring",
      ref: a,
      class: "cursor-ring",
      popover: "manual",
      "aria-hidden": "true"
    }, [
      de(Xt, {
        kind: f.value,
        axis: M.value,
        pressed: y.value,
        size: e.size,
        "echo-x": m.value,
        "echo-y": p.value
      }, null, 8, ["kind", "axis", "pressed", "size", "echo-x", "echo-y"])
    ], 512));
  }
}, Wt = ["aria-label"], Yt = ["disabled", "aria-pressed", "onClick"], ua = {
  __name: "FormSegments",
  props: { modelValue: { default: void 0 }, label: String, options: { type: Array, required: !0 } },
  emits: ["update:modelValue"],
  setup(e, { emit: l }) {
    const a = l;
    return (f, M) => (C(), L("div", {
      class: "segments",
      role: "group",
      "aria-label": e.label
    }, [
      (C(!0), L(pe, null, he(e.options, (y) => (C(), L("button", {
        key: y.value ?? y.label,
        type: "button",
        disabled: y.disabled,
        "aria-pressed": e.modelValue === y.value,
        onClick: (m) => a("update:modelValue", y.value)
      }, Q(y.label), 9, Yt))), 128))
    ], 8, Wt));
  }
}, qt = ["aria-label"], Ut = ["aria-pressed", "onClick"], da = {
  __name: "PanelTabs",
  props: { modelValue: String, options: { type: Array, required: !0 }, label: String },
  emits: ["update:modelValue"],
  setup(e, { emit: l }) {
    const a = e, f = l, M = w(null), y = w([]), m = w({ transform: "translateX(0px)", width: "28px", opacity: 0 });
    function p() {
      const s = a.options.indexOf(a.modelValue), b = y.value[s];
      if (!b) {
        m.value = { opacity: 0 };
        return;
      }
      m.value = {
        transform: `translateX(${b.offsetLeft}px)`,
        width: `${b.offsetWidth}px`,
        opacity: 1
      };
    }
    let r;
    return ve(
      () => [a.modelValue, ...a.options],
      () => Me(p)
    ), fe(() => {
      Me(p), M.value && (r = new ResizeObserver(p), r.observe(M.value));
    }), ue(() => {
      r == null || r.disconnect();
    }), (s, b) => (C(), L("div", {
      ref_key: "tabBar",
      ref: M,
      class: "panel-tabs",
      role: "group",
      "aria-label": e.label
    }, [
      (C(!0), L(pe, null, he(e.options, (d, R) => (C(), L("button", {
        key: d,
        ref_for: !0,
        ref: (g) => y.value[R] = g,
        "aria-pressed": e.modelValue === d,
        type: "button",
        onClick: (g) => f("update:modelValue", d)
      }, Q(d), 9, Ut))), 128)),
      x("span", {
        class: "tab-indicator",
        style: K(m.value),
        "aria-hidden": "true"
      }, null, 4)
    ], 8, qt));
  }
}, jt = {
  key: 0,
  class: "toast",
  role: "status"
}, fa = {
  __name: "Toast",
  props: { message: String },
  setup(e) {
    return (l, a) => (C(), ye(Ce, { name: "toast" }, {
      default: ke(() => [
        e.message ? (C(), L("output", jt, Q(e.message), 1)) : G("", !0)
      ]),
      _: 1
    }));
  }
}, Kt = { class: "panel" }, Gt = {
  key: 0,
  class: "panel-heading"
}, Jt = {
  key: 0,
  class: "panel-foot"
}, pa = {
  __name: "Panel",
  props: { title: String, contentClass: String },
  setup(e) {
    return (l, a) => (C(), L("aside", Kt, [
      ce(l.$slots, "header", {}, () => [
        e.title ? (C(), L("header", Gt, Q(e.title), 1)) : G("", !0)
      ]),
      de(Pt, {
        class: "panel-scroll",
        "content-class": e.contentClass
      }, {
        default: ke(() => [
          ce(l.$slots, "default")
        ]),
        _: 3
      }, 8, ["content-class"]),
      l.$slots.footer ? (C(), L("footer", Jt, [
        ce(l.$slots, "footer")
      ])) : G("", !0)
    ]));
  }
};
export {
  ta as FnBrand,
  ea as FnButton,
  oa as FnColor,
  ca as FnCursor,
  Xt as FnCursorGlyph,
  we as FnIcon,
  ia as FnInput,
  pa as FnPanel,
  na as FnRange,
  Pt as FnScrollArea,
  ua as FnSegments,
  aa as FnSelect,
  ra as FnSwitch,
  da as FnTabs,
  la as FnTextarea,
  fa as FnToast,
  Qt as FnWorkspace,
  sa as cursorModes,
  Ye as mountPanelLayout
};
