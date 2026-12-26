// Makes every window draggable, minimisable and full screen
(() => {
    if (window !== window.top) return; // not inside the Snake or demo frames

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
    .win-grip { align-self: flex-end; flex-shrink: 0; display: block; margin: auto 0 0 auto; width: 18px; height: 18px; cursor: nwse-resize; touch-action: none; background: linear-gradient(135deg, transparent 50%, #8b5cf6 50%); }
    .win:is(.min, .max) > .win-grip { display: none !important; }`;
    document.head.append(style);

    let top = 50;
    function enhance(win) {
        const bar = win.querySelector(":scope > .term-bar, :scope > header, :scope > .bar");
        if (!bar || bar.classList.contains("win-bar")) return;
        win.classList.add("win");
        bar.classList.add("win-bar");

        const close = bar.querySelector('button[aria-label="Close"]');
        const button = (label, name, mode) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = label;
            b.setAttribute("aria-label", name);
            b.onclick = event => {
                event.stopPropagation();
                const on = !win.classList.contains(mode);
                win.classList.remove("min", "max");
                win.classList.toggle(mode, on);
            };
            bar.insertBefore(b, close);
        };
        button("_", "Minimise", "min");
        button("□", "Full screen", "max");

        let x = 0, y = 0, start = null;
        bar.addEventListener("pointerdown", event => {
            if (event.target.closest("button, select") || win.matches(".min, .max")) return;
            start = [event.clientX - x, event.clientY - y];
            bar.setPointerCapture(event.pointerId);
        });
        bar.addEventListener("pointermove", event => {
            if (!start) return;
            // Keep the title bar on screen so the window can't get lost
            const box = bar.getBoundingClientRect();
            let nx = event.clientX - start[0], ny = event.clientY - start[1];
            nx = Math.max(x - box.right + 80, Math.min(nx, x + innerWidth - box.left - 80));
            ny = Math.max(y - box.top, Math.min(ny, y + innerHeight - box.bottom));
            x = nx;
            y = ny;
            win.style.transform = `translate(${x}px, ${y}px)`;
        });
        const stop = () => { start = null; };
        bar.addEventListener("pointerup", stop);
        bar.addEventListener("pointercancel", stop);
        win.addEventListener("pointerdown", () => { win.style.zIndex = ++top; });

        const grip = document.createElement("div");
        grip.className = "win-grip";
        grip.title = "Drag to resize";
        win.append(grip);

        let size = null;
        grip.addEventListener("pointerdown", event => {
            event.preventDefault();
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
        const done = () => { size = null; };
        grip.addEventListener("pointerup", done);
        grip.addEventListener("pointercancel", done);
    }

    const scan = () => document.querySelectorAll("dialog, .term").forEach(enhance);
    new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", scan);
})();
