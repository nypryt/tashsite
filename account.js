// Website account: log in with a Tash web code, and settings follow you
(() => {
    if (window !== window.top) return;
    const KEYS = ["mode", "look", "admin", "fulladmin", "retro", "uwu", "theme",
        "demo-theme", "date", "frozen", "ice", "noascii", "mod", "mods", "memes", "pass", "stage", "secret", "keycopied", "locked", "owner", "ending", "story", "eggs-found", "ny2027", "nonewyear", "nolore", "mute", "map", "map-id", "map-pin"].map(k => "tash-" + k);
    const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
    const set = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
    const snapshot = () => JSON.stringify(Object.fromEntries(
        KEYS.filter(k => get(k) !== null).map(k => [k, get(k)])));

    async function api(action, code, data, keepalive) {
        const response = await fetch("/api/sync", { method: "POST", keepalive,
            body: JSON.stringify({ action, code, data }) });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || "Accounts are unavailable right now.");
        return result;
    }

    // Replace this browser's settings with the account's
    function apply(data) {
        KEYS.forEach(k => set(k, typeof data[k] === "string" ? data[k] : null));
        set("tash-sync-last", snapshot());
        window.tashSwitching = true;
        location.reload();
    }

    async function push(keepalive) {
        const code = get("tash-code-web"), now = snapshot();
        if (!code || now === get("tash-sync-last")) return;
        await api("save", code, JSON.parse(now), keepalive);
        set("tash-sync-last", now);
    }

    // Changes made here win; otherwise take whatever another device saved
    async function sync() {
        const code = get("tash-code-web");
        if (!code) return;
        if (snapshot() !== get("tash-sync-last")) return push();
        const { data } = await api("load", code);
        if (!data) return;
        if (KEYS.some(k => (data[k] ?? null) !== get(k))) apply(data);
    }

    // View-only dashboard, refreshed while it is open
    function dashboard() {
        document.getElementById("dashboard")?.remove();
        const el = (tag, className, text = "") => Object.assign(document.createElement(tag), { className, textContent: text });
        if (!document.getElementById("dash-style")) {
            const style = el("style", "");
            style.id = "dash-style";
            style.textContent = `
            .term.setup#dashboard { width: min(900px, 94vw); font: 13px/1.5 "Segoe UI", Arial, sans-serif; }
            #dashboard .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; padding: 14px; }
            #dashboard .card { border: 1px solid var(--border, #30303c); padding: 12px 14px; max-height: 260px; overflow: auto; }
            #dashboard h3 { font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--muted, #92929f); margin-bottom: 8px; }
            #dashboard .row { display: flex; justify-content: space-between; gap: 12px; padding: 5px 0; border-top: 1px solid var(--border, #30303c); overflow-wrap: anywhere; }
            #dashboard .dot { display: inline-block; width: 7px; height: 7px; margin-right: 8px; background: #6b6b78; }
            #dashboard .dot.up { background: var(--green, #7ee0ae); }
            #dashboard .bar { height: 4px; background: var(--border, #30303c); margin-bottom: 6px; }
            #dashboard .bar i { display: block; height: 100%; background: var(--purple2, #8b5cf6); }
            #dashboard .status { padding: 10px 14px 0; color: var(--muted, #92929f); }`;
            document.head.append(style);
        }
        const box = el("dialog", "term setup");
        box.id = "dashboard";
        box.innerHTML = '<div class="term-bar"><span>TASH Dashboard</span><button type="button" aria-label="Close">X</button></div><div class="status" role="status">Loading...</div><div class="grid"></div>';
        const status = box.querySelector(".status"), grid = box.querySelector(".grid");

        async function refresh() {
            try {
                const { dash, at } = await api("dash", get("tash-code-web"));
                if (!dash) {
                    status.textContent = "No data yet. On your device, run: tash net websync --on";
                    return;
                }
                const minutes = Math.round((Date.now() - new Date(at)) / 60000);
                status.textContent = (minutes < 3 ? "Live" : "Not syncing") + ". Updated " + new Date(at).toLocaleString();
                grid.replaceChildren(...Object.entries(dash).map(([title, items]) => {
                    const card = el("section", "card");
                    card.style.padding = "12px 14px";
                    card.append(el("h3", "", title));
                    items.forEach(item => {
                        const row = el("div", "row"), name = el("span", "");
                        if (item.state) name.append(el("span", "dot" + (["online", "running"].includes(item.state) ? " up" : "")));
                        name.append(item.name);
                        row.append(name, el("span", "", [item.info, item.state].filter(Boolean).join(" - ")));
                        card.append(row);
                        const percent = /^(\d+)%$/.exec(item.info || "");
                        if (percent) {
                            const bar = el("div", "bar"), fill = el("i", "");
                            fill.style.width = Math.min(100, percent[1]) + "%";
                            bar.append(fill);
                            card.append(bar);
                        }
                    });
                    return card;
                }));
            } catch (error) {
                status.textContent = error.message;
            }
        }
        const timer = setInterval(() => box.isConnected ? refresh() : clearInterval(timer), 30000);
        box.querySelector("button").onclick = () => box.remove();
        document.body.append(box);
        box.showModal();
        refresh();
    }

    function open() {
        document.getElementById("account")?.remove();
        const box = document.createElement("dialog");
        box.id = "account";
        box.className = "term setup";
        box.innerHTML = '<div class="term-bar"><span>TASH account</span><button type="button" aria-label="Close">X</button></div><div class="setup-body" style="padding:18px"></div>';
        box.querySelector("button").onclick = () => box.remove();
        const body = box.querySelector(".setup-body");
        const add = (tag, props) => body.appendChild(Object.assign(document.createElement(tag), props));
        const note = document.createElement("p");
        note.setAttribute("role", "status");
        const button = (text, run) => add("button", { type: "button", className: "button", textContent: text,
            style: "margin:10px 10px 0 0;cursor:pointer",
            onclick: async () => {
                note.textContent = "Working...";
                try { await run(); } catch (error) { note.textContent = error.message; }
            } });
        const logout = () => { set("tash-code-web", null); set("tash-sync-last", null); open(); };

        if (get("tash-code-web")) {
            add("p", { textContent: "Logged in. Your modes, themes, secrets and map pin are saved." });
            button("MY DASHBOARD", async () => { box.remove(); dashboard(); });
            button("LOG OUT", async () => { await push(); logout(); });
            let sure = false;
            button("DELETE ACCOUNT", async () => {
                if (!sure) { sure = true; note.textContent = "Press it again to delete."; return; }
                await api("delete", get("tash-code-web"));
                logout();
            });
        } else {
            add("p", { textContent: "In a terminal, run this, then paste the code below:" });
            add("pre", { textContent: "tash net webcode" });
            const input = add("input", { type: "password", placeholder: "TWEB-...", autocomplete: "off",
                style: "display:block;width:100%;padding:8px;font-size:16px" });
            button("LOG IN", async () => {
                const code = input.value.trim();
                const { data } = await api("load", code);
                set("tash-code-web", code);
                if (data) return apply(data);
                await api("save", code, JSON.parse(snapshot())); // new account
                set("tash-sync-last", snapshot());
                open();
            });
            add("p", { textContent: "Never paste your network key here, only the web code." });
        }
        body.append(note);
        document.body.append(box);
        box.showModal();
    }

    const links = document.querySelector(".nav-links");
    if (links) {
        const link = document.createElement("a");
        link.href = "#account";
        link.textContent = "Account";
        link.onclick = event => { event.preventDefault(); open(); };
        links.append(link);
    }
    const quiet = () => {};
    sync().catch(quiet);
    setInterval(() => push().catch(quiet), 10000);
    addEventListener("pagehide", () => push(true).catch(quiet));
})();
