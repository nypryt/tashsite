// Website account: log in with a Tash web code, and settings follow you
(() => {
    if (window !== window.top) return;
    const KEYS = ["mode", "look", "admin", "fulladmin", "retro", "uwu", "theme",
        "demo-theme", "date", "map", "map-id", "map-pin"].map(k => "tash-" + k);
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
            button("MY DASHBOARD", async () => {
                const { dash, at } = await api("dash", get("tash-code-web"));
                if (!dash) {
                    note.textContent = "Nothing uploaded yet. Run: tash net websync";
                    return;
                }
                note.textContent = "Last upload: " + new Date(at).toLocaleString();
                box.querySelector(".dash")?.remove();
                const view = add("div", { className: "dash", style: "max-height:45vh;overflow:auto" });
                Object.entries(dash).forEach(([title, items]) => {
                    view.append(Object.assign(document.createElement("h3"), { textContent: title }));
                    items.forEach(item => view.append(Object.assign(document.createElement("div"),
                        { textContent: [item.name, item.info, item.state].filter(Boolean).join("  |  ") })));
                });
            });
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
