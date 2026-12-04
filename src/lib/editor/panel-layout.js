function trackPanelEdges(work, nav, signal) {
    let frame = 0, pointerX;
    function clear() {
        cancelAnimationFrame(frame);
        frame = 0;
        delete nav.dataset.near;
    }
    function update(x) {
        pointerX = x;
        if (frame) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            const bounds = nav.getBoundingClientRect();
            const left = Math.abs(pointerX - bounds.left);
            const right = Math.abs(pointerX - bounds.right);
            const side = Math.min(left, right) <= 72 ? (left < right ? "left" : "right") : "";
            if (side !== (nav.dataset.near || "")) {
                if (side) nav.dataset.near = side;
                else delete nav.dataset.near;
            }
        });
    }
    work.addEventListener("pointermove", event => {
        if (event.pointerType === "touch" || event.buttons) clear();
        else update(event.clientX);
    }, { passive: true, capture: true, signal });
    work.addEventListener("pointerleave", clear, { signal });
    window.addEventListener("blur", clear, { signal });
    // Pointer events inside an embedded page do not bubble into the editor.
    window.addEventListener("message", event => {
        if (event.data?.type !== "framenote-edge-pointer") return;
        const x = event.data.fraction;
        if (!Number.isFinite(x) || x < 0 || x > 1) return;
        for (const iframe of work.querySelectorAll("iframe:hover")) {
            if (iframe.contentWindow !== event.source || new URL(iframe.src || "about:blank", document.baseURI).origin !== event.origin) continue;
            const bounds = iframe.getBoundingClientRect();
            update(bounds.left + x * bounds.width);
            break;
        }
    }, { signal });
    signal.addEventListener("abort", clear, { once: true });
    return clear;
}

// Host panels stay mounted so drafts, scroll positions and native handlers survive a fold.
export function mountPanelLayout(work, { left, right, center, leftLabel = "左侧面板", rightLabel = "右侧面板" }) {
    const life = new AbortController();
    const { signal } = life;
    const compact = matchMedia("(max-width: 960px)");
    const folded = new Set();
    const panels = [left, right];
    const nav = document.createElement("nav");
    nav.className = "fn-panel-edges";
    nav.setAttribute("aria-label", "侧面板");
    work.classList.add("fn-workspace");
    center.classList.add("fn-workspace-center");
    for (const [i, panel] of panels.entries()) {
        const side = i === 0 ? "left" : "right";
        panel.classList.add("fn-workspace-" + side);
        const button = document.createElement("button");
        button.type = "button";
        button.className = "fn-panel-edge";
        button.dataset.panel = side;
        button.setAttribute("aria-label", i === 0 ? leftLabel : rightLabel);
        button.setAttribute("aria-controls", panel.id);
        nav.append(button);
    }
    center.prepend(nav);
    const clearEdge = trackPanelEdges(work, nav, signal);
    let hidden = false;
    function sync() {
        clearEdge();
        for (const [i, panel] of panels.entries()) {
            const button = nav.children[i];
            const open = !hidden && (compact.matches ? work.dataset.drawer === panel.id : !folded.has(panel.id));
            if (!open && !hidden && panel.contains(document.activeElement)) button.focus({ preventScroll: true });
            panel.setAttribute("aria-hidden", String(!open));
            button.setAttribute("aria-expanded", String(open));
            button.title = (open ? "收起" : "展开") + button.getAttribute("aria-label");
        }
    }
    function closeDrawer() {
        if (!work.dataset.drawer) return;
        work.dataset.drawer = "";
        sync();
    }
    function resetDrawer() {
        work.dataset.drawer = "";
        sync();
    }
    compact.addEventListener("change", resetDrawer, { signal });
    resetDrawer();
    nav.addEventListener("click", event => {
        const button = event.target.closest("button");
        if (!button) return;
        const id = button.getAttribute("aria-controls");
        if (compact.matches) work.dataset.drawer = work.dataset.drawer === id ? "" : id;
        else if (folded.has(id)) folded.delete(id);
        else folded.add(id);
        sync();
    }, { signal });
    center.addEventListener("click", event => {
        if (!nav.contains(event.target)) closeDrawer();
    }, { signal });
    work.addEventListener("keydown", event => {
        if (event.key === "Escape" && !event.defaultPrevented) closeDrawer();
    }, { signal });
    return {
        controls: nav,
        closeDrawer,
        setHidden(value) {
            hidden = value;
            nav.hidden = hidden;
            resetDrawer();
        },
        destroy() {
            life.abort();
            nav.remove();
            delete work.dataset.drawer;
            work.classList.remove("fn-workspace");
            center.classList.remove("fn-workspace-center");
            for (const panel of panels) {
                panel.classList.remove("fn-workspace-left", "fn-workspace-right");
                panel.removeAttribute("aria-hidden");
            }
        },
    };
}
