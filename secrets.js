// Hidden commands, shared by index.html and 404.html
(() => {
    const root = document.documentElement;
    const themes = {
        // name: [background, panel, accent, accent2, text, muted, border]
        hacker: ["#000000", "#031103", "#39ff6a", "#0f8a32", "#b6ffc6", "#4fbf6b", "#0f5a24"],
        amber: ["#120b00", "#1f1400", "#ffc14d", "#b86e00", "#ffe7bd", "#c99a55", "#5c3b05"],
        ocean: ["#04121c", "#08202f", "#5fd4ff", "#1479a8", "#e3f6ff", "#83aabf", "#16465f"],
        vapor: ["#190a24", "#27103a", "#ff7ad9", "#a33bbd", "#fff0fb", "#bd93c9", "#4d2165"],
        mono: ["#0d0d0d", "#181818", "#ffffff", "#666666", "#eeeeee", "#999999", "#3a3a3a"]
    };

    const style = document.createElement("style");
    style.textContent = `
    html[data-secret] { --bg: var(--s0); --panel: var(--s1); --panel2: var(--s1); --purple: var(--s2); --purple2: var(--s3); --text: var(--s4); --muted: var(--s5); --border: var(--s6); --green: var(--s2); }
    html[data-secret] body, html[data-secret] nav, html[data-secret] .hero { background-color: var(--s0); color: var(--s4); }
    html[data-secret] .term, html[data-secret] .term pre { background-color: var(--s0); border-color: var(--s3); color: var(--s4); }
    html[data-secret] .term-bar, html[data-secret] .bar, html[data-secret] a.primary, html[data-secret] .button.primary { background: var(--s3); border-color: var(--s3); color: #fff; }
    html[data-secret] h1, html[data-secret] h1 span { color: var(--s2); text-shadow: 5px 5px 0 var(--s6); }
    html[data-secret] .button, html[data-secret] .os-card, html[data-secret] .feature, html[data-secret] .download-panel, html[data-secret] .notes, html[data-secret] .term { box-shadow: 6px 6px 0 var(--s6); }
    html[data-secret] .os-card.active { background: var(--s6); }
    .secret { margin: auto; width: min(620px, 94vw); max-height: 85vh; overflow: auto; padding: 0; background: #09090d; color: #eeeef5; border: 2px solid var(--purple2, #8b5cf6); font: 13px/1.6 monospace; text-align: left; }
    .secret::backdrop { background: #000c; }
    .secret header { display: flex; justify-content: space-between; gap: 10px; padding: 8px 12px; background: var(--purple2, #8b5cf6); color: #fff; font-weight: 700; }
    .secret button, #revert { font: inherit; cursor: pointer; background: none; color: inherit; border: 2px solid currentColor; padding: 2px 10px; }
    .secret pre { margin: 0; padding: 16px; overflow-x: auto; font: inherit; line-height: 1.25; min-height: 0; }
    .secret .choices { display: flex; flex-wrap: wrap; gap: 10px; padding: 0 16px 16px; }
    #revert { color: var(--purple, #a78bfa); font: 700 12px monospace; }
    #secret-code { position: fixed; top: 0; left: 0; width: 1px; height: 1px; opacity: 0; font-size: 16px; }`;
    document.head.append(style);

    // Theme, remembered between pages
    let revert;
    function apply(name) {
        const colors = themes[name];
        revert?.remove();
        revert = null;
        if (!colors) {
            delete root.dataset.secret;
        } else {
            root.dataset.secret = name;
            colors.forEach((c, i) => root.style.setProperty("--s" + i, c));
            revert = document.createElement("button");
            revert.id = "revert";
            revert.type = "button";
            revert.textContent = "Revert";
            revert.onclick = () => apply(null);
            const links = document.querySelector(".nav-links");
            if (links) links.append(revert);
            else {
                revert.style.cssText = "position:fixed;top:12px;right:12px";
                document.body.append(revert);
            }
        }
        try { localStorage.setItem("tash-theme", colors ? name : ""); } catch {}
    }
    try { apply(localStorage.getItem("tash-theme")); } catch {}

    function open(title, text, choices = []) {
        const box = document.createElement("dialog");
        box.className = "secret";
        box.innerHTML = '<header><span></span><button type="button" aria-label="Close">X</button></header><pre></pre><div class="choices"></div>';
        box.querySelector("span").textContent = title;
        box.querySelector("pre").textContent = text;
        box.querySelector("header button").onclick = () => box.close();
        box.addEventListener("close", () => box.remove());
        choices.forEach(([label, run]) => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = label;
            button.onclick = run;
            box.querySelector(".choices").append(button);
        });
        document.body.append(box);
        box.showModal();
        return box.querySelector("pre");
    }

    const logo = `  ████████╗ █████╗ ███████╗██╗  ██╗
  ╚══██╔══╝██╔══██╗██╔════╝██║  ██║
     ██║   ███████║███████╗███████║
     ██║   ██╔══██║╚════██║██╔══██║
     ██║   ██║  ██║███████║██║  ██║
     ╚═╝   ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝`;

    async function versions() {
        const out = open("TASH — versions", "Loading...");
        const num = r => r.tag_name.match(/\d+(\.\d+)*/)?.[0] || "0";
        const get = async repo => {
            const response = await fetch(`https://api.github.com/repos/nypryt/${repo}/releases?per_page=100`);
            if (!response.ok) throw new Error(response.status);
            return (await response.json()).filter(r => !r.draft)
                .sort((a, b) => num(b).localeCompare(num(a), undefined, { numeric: true }));
        };
        try {
            const [now, ancient] = await Promise.all([get("Tash"), get("Tash-Old")]);
            const stable = now.find(r => !r.prerelease);
            const preview = now.find(r => r.prerelease && (!stable ||
                num(r).localeCompare(num(stable), undefined, { numeric: true }) > 0));
            const list = items => items.map(r => "  " + r.tag_name).join("\n") || "  none";
            out.textContent = [
                "STABLE", list(stable ? [stable] : []),
                "PREVIEW", list(preview ? [preview] : []),
                "OLD", list(now.filter(r => r !== stable && r !== preview)),
                "ANCIENT", list(ancient)
            ].join("\n");
        } catch {
            out.textContent = "Couldn’t reach GitHub. Try again later.";
        }
    }

    const picker = () => open("KONAMI UNLOCKED", "Choose a theme:",
        [...Object.keys(themes).map(n => [n.toUpperCase(), () => apply(n)]),
         ["DEFAULT", () => apply(null)]]);

    const konami = "arrowup,arrowup,arrowdown,arrowdown,arrowleft,arrowright,arrowleft,arrowright,b,a";
    let typed = "", recent = [];

    function char(c) {
        typed = (typed + c.toLowerCase()).slice(-12);
        const hit = word => typed.endsWith(word);
        let found = true;
        if (hit("sudo") || hit("--version")) versions();
        else if (hit("tash")) open("TASH", logo);
        else if (hit("konami")) picker(); // for phones
        else if (hit("1337") || hit("hacker") || hit("binary") || /[01]{4}$/.test(typed)) apply("hacker");
        else found = false;
        if (found) typed = "";
    }

    const busy = () => document.querySelector("dialog[open]");

    document.addEventListener("keydown", event => {
        if (busy() || event.ctrlKey || event.metaKey ||
            event.target.matches("input, textarea, select")) return;
        recent = [...recent, event.key.toLowerCase()].slice(-10);
        if (recent.join() === konami) {
            recent = [];
            typed = "";
            event.preventDefault();
            picker();
        } else if (event.key.length === 1) {
            char(event.key);
        }
    });

    // Phones type into a hidden box (capture: read it before the page clears it)
    document.addEventListener("input", event => {
        if (busy() || !["code", "secret-code"].includes(event.target.id)) return;
        [...event.target.value].forEach(char);
        if (event.target.id === "secret-code") event.target.value = "";
    }, true);

    const footer = document.querySelector("footer .footer-inner > div");
    if (footer) {
        const input = document.createElement("input");
        input.id = "secret-code";
        input.setAttribute("aria-label", "Secret code");
        input.autocapitalize = "off";
        input.autocomplete = "off";
        document.body.append(input);
        footer.onclick = () => input.focus({ preventScroll: true });
    }
})();
