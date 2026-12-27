// Makes every window draggable, minimisable and full screen
(() => {
    // Site mode: "pro", "normal" (default) or "fun"
    let mode = "normal";
    try { mode = localStorage.getItem("tash-mode") || mode; } catch {}
    window.tashMode = mode;
    const fun = mode === "fun" || mode === "furry";
    let uwu = mode === "furry";
    try { uwu = uwu || localStorage.getItem("tash-uwu") === "1"; } catch {}

    if (mode === "furry" && window === window.top) {
        document.documentElement.dataset.mode = "furry";
        const kitty = document.createElement("style");
        kitty.textContent = `
        html[data-mode="furry"]:not([data-secret]) { --bg: #fff0f7; --panel: #ffe0f0; --panel2: #ffd3ea; --border: #f2a6cf; --purple: #c2367f; --purple2: #e0559c; --text: #4a1636; --muted: #8a4a6e; --green: #9b2f91; }
        html[data-mode="furry"]:not([data-secret]) :is(body, nav:not(.wiki-sidebar), .hero) { background-color: #fff0f7; color: #4a1636; }
        html[data-mode="furry"] h1, html[data-mode="furry"] h2, html[data-mode="furry"] h3, html[data-mode="furry"] .button, html[data-mode="furry"] .logo { font-family: "Comic Sans MS", "Chalkboard SE", cursive; }
        html[data-mode="furry"] h1 { color: #c2367f; text-shadow: 4px 4px 0 #ffc2e2; }
        html[data-mode="furry"] h1::after { content: " =^.^="; }
        html[data-mode="furry"] h2::before { content: "(=^-^=) "; }
        html[data-mode="furry"] :is(.button, .os-card, .feature, .download-panel, .notes, .term, a.primary) { border-radius: 18px; box-shadow: 5px 5px 0 #f7b8da; }
        html[data-mode="furry"] .os-card.active { background: #ffc2e2; }
        html[data-mode="furry"] :is(.term, .secret, .mapwin) { color: #eeeef5; }
        html[data-mode="furry"] body::after { content: "=^..^=  nya~"; position: fixed; right: 12px; bottom: 8px; z-index: 40; font: 700 16px monospace; color: #c2367f; pointer-events: none; }`;
        document.head.append(kitty);
    }
    if (window !== window.top) return; // not inside the Snake or demo frames

    document.addEventListener("DOMContentLoaded", () => {
        const menu = document.createElement("select");
        menu.id = "mode";
        menu.setAttribute("aria-label", "Site theme");
        [["pro", "Professional Theme"], ["normal", "Normal"], ["fun", "Fun Theme"]]
            .concat(uwu ? [["furry", "Furry Mode"]] : [])
            .forEach(([value, label]) => menu.add(new Option(label, value, false, value === mode)));
        menu.onchange = () => {
            try {
                localStorage.setItem("tash-mode", menu.value);
                sessionStorage.removeItem("tash-windows");
            } catch {}
            window.tashSwitching = true; // don't save open windows on the way out
            location.reload();
        };
        const links = document.querySelector(".nav-links");
        if (links) {
            links.style.cssText += "flex-wrap:wrap;align-items:center";
            links.append(menu);
        } else {
            menu.style.cssText = "position:fixed;top:12px;right:12px;z-index:60";
            document.body.append(menu);
        }
    });

    // Open dialogs as normal floating windows, so the page stays usable
    HTMLDialogElement.prototype.showModal = function () { this.show(); };

    const style = document.createElement("style");
    style.textContent = `
    dialog.win { position: fixed; inset: 0; margin: auto; height: fit-content; z-index: 50; }
    .win-bar { display: flex; align-items: center; gap: 8px; cursor: move; touch-action: none; user-select: none; }
    .win-bar > span:first-child { margin-right: auto; }
    .win-bar button { font: inherit; cursor: pointer; background: none; color: inherit; border: 2px solid currentColor; padding: 0 9px; }
    .win.min > :not(.win-bar) { display: none !important; }
    .win.min { position: fixed !important; inset: auto auto 12px 12px !important; margin: 0 !important; width: min(340px, 90vw) !important; height: auto !important; transform: none !important; }
    .win.max { position: fixed !important; inset: 0 !important; margin: 0 !important; width: 100vw !important; max-width: 100vw !important; height: 100dvh !important; max-height: 100dvh !important; transform: none !important; display: flex; flex-direction: column; overflow: auto; }
    .win:is(.max, .sized) > :not(.win-bar) { flex-shrink: 0; }
    .win:is(.max, .sized) .term-screen, .win:is(.max, .sized) > .win-bar + div:not(.setup-body):not(.choices), .win:is(.max, .sized) > iframe { flex: 1 1 0 !important; height: auto !important; min-height: 0; }
    .win.max canvas { width: min(92vw, 70vh) !important; align-self: center; }
    .win.sized { display: flex; flex-direction: column; overflow: auto; max-width: none !important; max-height: none !important; }
    .win.sized canvas { width: auto !important; max-width: 100%; flex: 1 1 0; min-height: 0; object-fit: contain; align-self: center; }
    dialog.win:not([open]) { display: none !important; }
    .win.pinned .win-bar { cursor: default; }
    .win.pinned .win-bar button[aria-label="Pin window"] { background: #7ee0ae; }
    .win.pinned [data-lockable] { opacity: .35; cursor: not-allowed; }
    .win.pinned > .win-grip { display: none !important; }
    /* page terminals stay under the nav bar, unless full screen */
    .term.win:not(dialog):not(.max):not(.min) { z-index: auto !important; }
    .term.win.max { z-index: 100 !important; }
    #mode { order: 99; margin-left: auto; font: 700 12px monospace; background: #18181f; color: #eeeef5; border: 2px solid #8b5cf6; box-shadow: 4px 4px 0 #2a2140; padding: 6px 8px; cursor: pointer; }
    .win-grip { align-self: flex-end; flex-shrink: 0; display: block; margin: auto 0 0 auto; width: 18px; height: 18px; cursor: nwse-resize; touch-action: none; background: linear-gradient(135deg, transparent 50%, #8b5cf6 50%); }
    .win:is(.min, .max) > .win-grip { display: none !important; }`;
    document.head.append(style);

    // Open windows follow you to the next page of the site
    window.tashRestore = {};
    const KEY = "tash-windows";
    // Pinned windows belong to one page: "main" or "404"
    const here = () => document.getElementById("hero-download") ? "main" : document.body.dataset.page || "404";
    const stored = () => {
        try { return JSON.parse(sessionStorage.getItem(KEY)) || []; } catch { return []; }
    };
    addEventListener("pagehide", () => {
        if (!fun || window.tashSwitching) return; // windows only follow in Fun
        const open = [...document.querySelectorAll("dialog[open][data-restore], .term[data-restore][style], .term.min, .term.max, .term.pinned")].map(win => ({
            data: JSON.parse(win.dataset.restore),
            state: win.tashState?.(),
            style: win.getAttribute("style"),
            x: win.dataset.x, y: win.dataset.y,
            page: win.classList.contains("pinned") ? here() : null,
            modes: ["min", "max", "sized", "pinned"].filter(m => win.classList.contains(m))
        }));
        // Keep windows that are pinned on the other page
        const elsewhere = stored().filter(item => item.page && item.page !== here());
        try { sessionStorage.setItem(KEY, JSON.stringify([...elsewhere, ...open])); } catch {}
    });
    addEventListener("load", () => {
        const saved = !fun ? [] : stored().filter(item => !item.page || item.page === here());
        // Rebuild a page terminal on a page that doesn't have it
        const float = (kind, title, inside) => {
            const box = document.createElement("dialog");
            box.className = "term setup";
            box.dataset.restore = JSON.stringify({ kind });
            box.innerHTML = '<div class="term-bar"><span></span><button type="button" aria-label="Close">X</button></div>';
            box.querySelector("span").textContent = title;
            box.querySelector("button").onclick = () => box.remove();
            box.append(inside);
            document.body.append(box);
            box.show();
            return box;
        };
        window.tashRestore.demo = () => {
            const own = document.querySelector('.hero .term');
            if (own) return own;
            const frame = document.createElement("iframe");
            frame.src = "/demo.html";
            frame.title = "Tash demo";
            frame.style.cssText = "width:100%;height:340px;border:0";
            return float("demo", "TASH demo", frame);
        };
        window.tashRestore.notfound = data => {
            const own = document.querySelector('main > .term');
            if (own) return own;
            const text = document.createElement("pre");
            text.style.cssText = "padding:16px;margin:0;white-space:pre-wrap";
            text.textContent = "> that page was not found";
            return float("notfound", "TASH — page not found", text);
        };
        saved.forEach(item => {
            const win = window.tashRestore[item.data.kind]?.(item.data, item.state);
            if (!win) return;
            if (item.style) win.setAttribute("style", item.style);
            win.dataset.x = item.x || 0;
            win.dataset.y = item.y || 0;
            win.classList.add(...item.modes);
        });
    });

    // Basic popup look for pages without theme.css
    const basics = document.createElement("style");
    basics.textContent = `
    :where(dialog.setup) { padding: 0; width: min(560px, 92vw); background: #09090d; color: #eeeef5; border: 2px solid #8b5cf6; font: 13px/1.7 monospace; text-align: left; }
    :where(.setup .term-bar) { display: flex; padding: 8px 12px; background: #8b5cf6; }
    :where(.setup-body) { padding: 18px; }
    :where(.setup-body pre) { white-space: pre-wrap; padding: 10px; background: #18181f; color: #7ee0ae; }`;
    document.head.append(basics);

    let top = 50;
    function enhance(win) {
        const bar = win.querySelector(":scope > .term-bar, :scope > header, :scope > .bar");
        if (!bar || bar.classList.contains("win-bar")) return;
        win.classList.add("win");
        if (!win.dataset.restore && !win.matches("dialog"))
            win.dataset.restore = JSON.stringify({ kind: win.closest(".hero") ? "demo" : "notfound" });
        bar.classList.add("win-bar");
        if (!fun) bar.style.cssText += "cursor:default;touch-action:auto";

        const close = bar.querySelector('button[aria-label="Close"]');
        const button = (label, name, mode) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = label;
            b.setAttribute("aria-label", name);
            b.dataset.lockable = "";
            b.onclick = event => {
                event.stopPropagation();
                if (win.classList.contains("pinned")) return;
                const on = !win.classList.contains(mode);
                win.classList.remove("min", "max");
                win.classList.toggle(mode, on);
            };
            bar.insertBefore(b, close);
        };
        const pin = document.createElement("button");
        pin.type = "button";
        pin.textContent = "[P]";
        pin.setAttribute("aria-label", "Pin window");
        pin.onclick = event => {
            event.stopPropagation();
            const on = win.classList.toggle("pinned");
            pin.setAttribute("aria-pressed", on);
        };
        if (fun) bar.insertBefore(pin, close);
        // The "page not found" terminal starts pinned
        if (fun && win.matches("main > .term")) {
            win.classList.add("pinned");
            pin.setAttribute("aria-pressed", "true");
        }
        if (fun) button("_", "Minimise", "min");
        // Outside Fun, only the Tash demo can go full screen
        if (fun || win.matches(".hero .term")) button("□", "Full screen", "max");

        let x = Number(win.dataset.x) || 0, y = Number(win.dataset.y) || 0, start = null;
        bar.addEventListener("pointerdown", event => {
            if (!fun || event.target.closest("button, select") || win.matches(".min, .max, .pinned")) return;
            start = [event.clientX - x, event.clientY - y];
            bar.setPointerCapture(event.pointerId);
        });
        bar.addEventListener("pointermove", event => {
            if (!start) return;
            // Keep the title bar on screen so the window can't get lost
            const box = bar.getBoundingClientRect();
            let nx = event.clientX - start[0], ny = event.clientY - start[1];
            nx = Math.max(x - box.right + 32, Math.min(nx, x + innerWidth - box.left - 32));
            ny = Math.max(y - box.top, Math.min(ny, y + innerHeight - box.top - 24));
            x = nx;
            y = ny;
            win.style.transform = `translate(${x}px, ${y}px)`;
        });
        const stop = () => { start = null; win.dataset.x = x; win.dataset.y = y; };
        bar.addEventListener("pointerup", stop);
        bar.addEventListener("pointercancel", stop);
        win.addEventListener("pointerdown", () => { win.style.zIndex = ++top; });

        const grip = document.createElement("div");
        grip.className = "win-grip";
        grip.title = "Drag to resize";
        if (fun) win.append(grip);

        let size = null;
        grip.addEventListener("pointerdown", event => {
            event.preventDefault();
            if (win.classList.contains("pinned")) return;
            const box = win.getBoundingClientRect();
            size = { box, px: event.clientX, py: event.clientY };
            grip.setPointerCapture(event.pointerId);
        });
        grip.addEventListener("pointermove", event => {
            if (!size) return;
            const { box, px, py } = size;
            win.classList.add("sized");
            win.style.boxSizing = "border-box";
            win.style.width = Math.max(240, box.width + event.clientX - px) + "px";
            win.style.height = Math.max(160, box.height + event.clientY - py) + "px";
            // Centred windows grow both ways, so hold the top-left corner still
            const now = win.getBoundingClientRect();
            x += box.left - now.left;
            y += box.top - now.top;
            win.style.transform = `translate(${x}px, ${y}px)`;
        });
        const done = () => { size = null; win.dataset.x = x; win.dataset.y = y; };
        grip.addEventListener("pointerup", done);
        grip.addEventListener("pointercancel", done);
    }

    const scan = () => document.querySelectorAll("dialog, .term").forEach(enhance);
    new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", scan);
})();
