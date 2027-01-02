// Makes every window draggable, minimisable and full screen
(() => {
    // Site mode: "pro", "normal" (default) or "fun"
    let noascii = false, memes = false, mods = [], locked = false, owner = false;
    let mode = "normal", admin = false, full = false, look = "default", uwu = false, retro = false, frozen = false, broken = 0;
    try {
        const get = key => localStorage.getItem(key);
        admin = get("tash-admin") === "1";
        full = get("tash-fulladmin") === "1";
        if (get("tash-mode") === "furry") { // from the older single menu
            localStorage.setItem("tash-mode", "normal");
            localStorage.setItem("tash-look", "furry");
        }
        if (admin) mode = get("tash-mode") || mode;
        look = get("tash-look") || look;
        uwu = get("tash-uwu") === "1" || look === "furry";
        retro = get("tash-retro") === "1";
        noascii = get("tash-noascii") === "1";
        memes = get("tash-memes") === "1";
        locked = get("tash-locked") === "1";
        owner = get("tash-owner") === "1";
        const old = get("tash-mod") || ""; // earlier single-choice setting
        mods = JSON.parse(get("tash-mods") || "null") ||
            (old === "both" ? ["noascii", "meme"] : old ? [old] : []);
        if (mode === "pro") mods = [];
        if (mode === "owner" && !owner) mode = "fulladmin";
        frozen = get("tash-frozen") === "1";
        broken = Number(get("tash-broken")) || 0;
    } catch {}
    const fun = ["fun", "fulladmin", "owner"].includes(mode);
    window.tashSudo = mode === "fulladmin" || mode === "owner";
    window.tashMods = mods;
    window.tashMode = mode;
    window.tashLook = look;
    window.tashFull = fun;
    if (window !== window.top) return; // not inside the Snake or demo frames
    const oldPage = /^\/(bodby|rkmuob)/.test(location.pathname);
    if (oldPage && mods.includes("nolore")) location.replace("/"); // those pages are lore

    // Original drawings made for this site
    const svg = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="100%">${body}</svg>`;
    const catArt = (fur, asleep) => svg("0 0 80 80", `
        <path d="M58 62q20-4 12-24" fill="none" stroke="${fur}" stroke-width="7" stroke-linecap="round"/>
        <ellipse cx="40" cy="60" rx="22" ry="17" fill="${fur}"/>
        <path d="M17 34L18 8l17 13zM63 34L62 8 45 21z" fill="${fur}"/>
        <path d="M21 24l1-10 8 7zM59 24l-1-10-8 7z" fill="#ffb3d1"/>
        <circle cx="40" cy="35" r="23" fill="${fur}"/>
        ${asleep
            ? '<path d="M26 34q5 5 10 0M44 34q5 5 10 0" fill="none" stroke="#3a1830" stroke-width="2.5" stroke-linecap="round"/>'
            : '<ellipse cx="31" cy="33" rx="4" ry="5.5" fill="#3a1830"/><ellipse cx="49" cy="33" rx="4" ry="5.5" fill="#3a1830"/><circle cx="32.5" cy="31" r="1.5" fill="#fff"/><circle cx="50.5" cy="31" r="1.5" fill="#fff"/>'}
        <path d="M37 41h6l-3 3.5z" fill="#e0559c"/>
        <path d="M34 47q3 3 6 0q3 3 6 0M22 41L6 38M22 46L7 49M58 41l16-3M58 46l15 3" fill="none" stroke="#3a1830" stroke-width="1.5" stroke-linecap="round"/>
        <ellipse cx="31" cy="74" rx="8" ry="5" fill="#fff"/><ellipse cx="49" cy="74" rx="8" ry="5" fill="#fff"/>`);
    const FUR = ["#f6a5c8", "#f2b47a", "#c9b6e8", "#f3dcc2", "#b9a39a", "#8f8a99"];
    const anyCat = i => catArt(FUR[i % FUR.length], i % 5 === 3);
    const treeArt = svg("0 0 80 100", `
        <rect x="34" y="82" width="12" height="16" fill="#7a4a24"/>
        <path d="M40 8L66 42H52l20 26H56l20 18H4l20-18H8l20-26H14z" fill="#1f8a4c"/>
        <path d="M40 1l3 7h7l-6 5 3 8-7-5-7 5 3-8-6-5h7z" fill="#ffd43b"/>
        <g fill="#ff5a5a"><circle cx="33" cy="36" r="4"/><circle cx="50" cy="62" r="4"/><circle cx="24" cy="78" r="4"/></g>
        <g fill="#4dabf7"><circle cx="47" cy="34" r="3.5"/><circle cx="30" cy="60" r="3.5"/><circle cx="56" cy="79" r="3.5"/></g>`);
    const snowmanArt = svg("0 0 80 100", `
        <path d="M20 58L4 44M60 58l16-14" stroke="#7a4a24" stroke-width="3" stroke-linecap="round"/>
        <circle cx="40" cy="74" r="24" fill="#fff"/><circle cx="40" cy="39" r="17" fill="#fff"/>
        <path d="M23 26h34M29 26V8h22v18" stroke="#222" stroke-width="5" fill="#222"/>
        <path d="M24 52q16 9 32 0l2 7q-18 10-36 0z" fill="#d6333f"/>
        <g fill="#222"><circle cx="34" cy="36" r="2.5"/><circle cx="46" cy="36" r="2.5"/><circle cx="40" cy="68" r="2.5"/><circle cx="40" cy="79" r="2.5"/></g>
        <path d="M40 41l15 4-15 3z" fill="#f08c2e"/>`);
    const giftArt = svg("0 0 80 80", `
        <rect x="10" y="32" width="60" height="44" rx="3" fill="#d6333f"/><rect x="6" y="22" width="68" height="16" rx="3" fill="#e8505a"/>
        <path d="M35 22h10v54H35z" fill="#ffd43b"/>
        <path d="M40 22C20 22 18 2 32 8q8 5 8 14q0-9 8-14c14-6 12 14-8 14z" fill="#ffd43b"/>`);
    const drawn = mods.includes("noascii");
    const base = document.createElement("style");
    base.textContent = `.ascii { white-space: pre !important; width: auto !important; font: 700 13px/1.15 monospace; text-align: left; }
    #mode, #look, #lang, #mods summary, #mods > div { font: 700 12px monospace; background: var(--panel, #18181f) !important; color: var(--text, #eeeef5) !important; border: 2px solid var(--purple2, #8b5cf6) !important; }
    #mode, #look, #lang, #mods summary { padding: 6px 8px; cursor: pointer; }
    #mods { order: 101; position: relative; } #lang { order: 102; max-width: 130px; }
    #mods > div { position: absolute; right: 0; top: 36px; z-index: 70; padding: 8px 12px; white-space: nowrap; }
    #mods label { display: block; cursor: pointer; padding: 3px 0; }
    #settings { position: relative; flex-shrink: 0; margin-left: auto; font: 700 12px monospace; }
    #settings > summary { cursor: pointer; padding: 6px 10px; border: 2px solid var(--purple2, #8b5cf6); background: var(--panel, #18181f); color: var(--text, #eeeef5); }
    #settings > div { position: absolute; right: 0; top: calc(100% + 8px); z-index: 80; display: flex; flex-direction: column; gap: 8px; width: 210px; max-height: 75vh; overflow-y: auto; padding: 10px; background: var(--panel, #18181f); border: 2px solid var(--purple2, #8b5cf6); }
    #settings:not([open]) > div { display: none; }
    #settings select, #settings #mods { width: 100%; max-width: none; margin: 0; }
    #settings #mods > div { position: static; margin-top: 4px; }`;
    // Every control in the Settings menu follows the current theme
    const ui = {
        furry: ["#ffd3ea", "#7a1f56", "#e0559c", "16px", '"Comic Sans MS", cursive', "solid"],
        retro: ["#c0c0c0", "#000000", "#ffffff", "0px", '"Times New Roman", serif', "outset"],
        rkmuob: ["#000000", "#39ff6a", "#0f8a32", "0px", "monospace", "solid"],
        frozen: new Date().getMonth() === 11 ? ["#14402b", "#fffaf0", "#e8d9a0", "10px", "monospace", "solid"]
            : ["#ffffff", "#0b2f4a", "#9fd0f0", "10px", "monospace", "solid"],
        2027: ["#17144a", "#fff8e1", "#ffd43b", "14px", "monospace", "solid"],
        meme: ["#ffe600", "#000000", "#000000", "0px", "Impact, sans-serif", "solid"]
    }[look] || ["#18181f", "#eeeef5", "#8b5cf6", "0px", "monospace", "solid"];
    ["bg", "fg", "line", "round", "font", "edge"].forEach((name, i) =>
        document.documentElement.style.setProperty("--ui-" + name, ui[i]));
    base.textContent += `
    html[data-secret] { --ui-bg: var(--s1) !important; --ui-fg: var(--s4) !important; --ui-line: var(--s3) !important; }
    html #settings#settings :is(summary, select, option, #mods > div), html #settings#settings > div {
        background: var(--ui-bg) !important; color: var(--ui-fg) !important; border: 2px var(--ui-edge) var(--ui-line) !important;
        border-radius: var(--ui-round) !important; font-family: var(--ui-font) !important; box-shadow: none !important; text-shadow: none !important; }
    html #settings#settings :is(label, input) { color: var(--ui-fg) !important; accent-color: var(--ui-line); font-family: var(--ui-font) !important; }`;
    document.head.append(base);
    const FACES = [" /\\_/\\\n( o.o )\n > ^ <", " /\\_/\\\n( ^.^ )\n (\")(\")", " |\\__/,|\n |_ _ |\n ( T )",
        " /\\_/\\\n( -.- ) zZ\n  u u", " /\\_/\\\n( >w< )\n  nya", "  ^~^\n ('Y')\n /   \\\n(\\|||/)"];
    const TREE = "    *\n   /o\\\n  /. .\\\n /o . o\\\n/_______\\\n   |_|";
    const SNOWMAN = "   _===_\n   (o.o)\n  <( : )>\n   ( : )";
    const GIFT = "  _\\/_\n |__||__|\n |__||__|";
    const picture = (className, drawing, css = "", text = "") => {
        const el = document.createElement("div");
        el.className = className;
        if (drawn || !text) el.innerHTML = drawing;
        else {
            el.textContent = text;
            el.className += " ascii";
        }
        el.style.cssText = css;
        el.setAttribute("aria-hidden", "true");
        return el;
    };

    // After the retro "rm -rf": blank for a while (refreshing won't help), then rebuild
    if (broken) {
        const blank = document.createElement("style");
        blank.textContent = "html { background: #fff !important; } body { display: none !important; }";
        document.head.append(blank);
        setTimeout(() => {
            if (oldPage) return location.replace("/");
            try { localStorage.removeItem("tash-broken"); } catch {}
            blank.remove();
            const parts = [...document.querySelectorAll("nav:not(.wiki-sidebar), header, main > *, footer")];
            parts.forEach(part => part.style.visibility = "hidden");
            const log = document.createElement("pre");
            log.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:300;background:#000;color:#fff;padding:10px;font:13px monospace";
            document.body.append(log);
            parts.forEach((part, i) => setTimeout(() => {
                part.style.visibility = "";
                log.textContent = `tashpagerestorer: rebuilding ${i + 1}/${parts.length}`;
                if (i === parts.length - 1) setTimeout(() => log.remove(), 1500);
            }, 600 * (i + 1)));
        }, Math.max(0, broken - Date.now()));
    }

    if (look === "retro" && !oldPage) {
        const style = document.createElement("style");
        style.textContent = `
        html, html[data-secret] { --bg: #008080; --panel: #c0c0c0; --panel2: #c0c0c0; --border: #808080; --purple: #000; --purple2: #000080; --text: #000; --muted: #000; --green: #000; }
        body, body .hero { background: #008080 !important; color: #000; font-family: "Times New Roman", serif !important; }
        body :is(nav, .feature, .os-card, .download-panel, .notes, .asset, .button, .setup, .secret, .mapwin, .invite, #mode, #look, main > a, .wiki-sidebar) { background: #c0c0c0 !important; color: #000 !important; border: 3px outset #fff !important; border-radius: 0 !important; box-shadow: none !important; }
        body :is(.feature, .os-card, .download-panel, .notes, .setup, .secret, .mapwin, .wiki-sidebar, .nav-links) *:not(.term-bar, .term-bar *, header, header *) { color: #000 !important; }
        body :is(h1, h2, h3, .logo, .button) { font-family: "Times New Roman", serif !important; text-shadow: none !important; }
        body h2::after, body .logo::before { display: none; }
        body .hero :is(h1, h1 span, p, .eyebrow, .status, .status span), body section > .container > :is(h2, p, .section-label), body footer, body footer * { color: #fff !important; }
        body :is(.term-bar, .secret header, .mapwin header, .invite header, .ticker), body :is(.term-bar, .secret header, .mapwin header) * { background-color: #000080 !important; color: #fff !important; }
        body :is(.setup input, .setup pre, .invite input) { background: #fff !important; color: #000 !important; border: 2px inset #fff !important; }
        body .mapwin svg { background: #000080; }
        body .mapwin path { fill: #c0c0c0; stroke: #000; }`;
        document.head.append(style);
    }

    // Meme theme: stickers, weird sounds and bad jokes. Nothing flashes
    if (look === "meme" && !oldPage) {
        const style = document.createElement("style");
        style.textContent = `
        html, html[data-secret] { --bg: #ffe600; --panel: #fff; --panel2: #fff; --border: #000; --purple: #000; --purple2: #ff2bd6; --text: #000; --muted: #222; --green: #0a7d2c; }
        body, body .hero, body nav:not(.wiki-sidebar) { background-color: #ffe600 !important; color: #000; font-family: "Comic Sans MS", "Chalkboard SE", cursive !important; }
        body :is(h1, h1 span, h2) { font-family: Impact, "Arial Black", sans-serif !important; text-transform: uppercase; color: #fff !important; -webkit-text-stroke: 2px #000; text-shadow: 4px 4px 0 #000 !important; }
        body :is(.feature, .os-card, .download-panel, .notes, .asset, .button, .setup, .secret, .mapwin, .wiki-sidebar) { background: #fff !important; color: #000 !important; border: 4px solid #000 !important; box-shadow: 8px 8px 0 #ff2bd6 !important; }
        body .feature:nth-child(odd) { rotate: -2.5deg; } body .feature:nth-child(even) { rotate: 2deg; } body .os-card:nth-child(odd) { rotate: 1.5deg; }
        body :is(.term-bar, .secret header, .mapwin header, .ticker) { background: #0057ff !important; color: #fff !important; }
        .sticker { position: absolute; z-index: 30; padding: 6px 12px; background: #ff2b2b; color: #fff; border: 3px solid #000; font: 900 18px Impact, sans-serif; cursor: pointer; white-space: nowrap; }
        .meme-toast { position: fixed; left: 50%; bottom: 60px; transform: translateX(-50%) rotate(-2deg); z-index: 90; max-width: 90vw; padding: 12px 18px; background: #fff; color: #000; border: 4px solid #000; font: 900 clamp(15px, 4vw, 24px) Impact, sans-serif; text-align: center; pointer-events: none; }
        @media (max-width: 900px) { .sticker { font-size: 11px; opacity: .85; } }`;
        document.head.append(style);
        const pick = list => list[Math.random() * list.length | 0];
        const jokes = ["bro really clicked that", "it works on my machine (it does not)", "99 bugs in the code... take one down... 127 bugs",
            "me: one small fix. also me at 4am:", "Docker: it ran in the container so ship the container", "POV: you pushed to main on a Friday",
            "nah bro is reading the jokes", "sudo make me a sandwich", "my code: *exists*  the compiler: absolutely not", "git commit -m \"stuff\""];
        const muted = () => { try { return localStorage.getItem("tash-mute") === "1"; } catch { return false; } };
        let audio = null;
        const tone = (type, from, to, length, delay = 0, loud = .18) => {
            const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + delay;
            osc.type = type;
            osc.frequency.setValueAtTime(from, t);
            osc.frequency.exponentialRampToValueAtTime(to, t + length);
            gain.gain.setValueAtTime(loud, t);
            gain.gain.exponentialRampToValueAtTime(.001, t + length);
            osc.connect(gain).connect(audio.destination);
            osc.start(t);
            osc.stop(t + length);
        };
        const sounds = [
            () => { tone("sine", 160, 35, 1.1, 0, .5); tone("triangle", 90, 30, .9, 0, .3); },          // boom
            () => tone("sawtooth", 220, 70, .45),                                                       // bruh
            () => [0, .16, .32].forEach((d, i) => [466, 470, 587].forEach(f => tone("square", f, f, i === 2 ? .5 : .12, d, .05))), // airhorn
            () => [0, .09, .18, .27].forEach((d, i) => tone("sine", 200 + i * 60, 600 + i * 90, .09, d)), // boing
            () => [392, 370, 349, 262].forEach((f, i) => tone("triangle", f, i === 3 ? f * .85 : f, i === 3 ? .6 : .22, i * .24)) // sad trombone
        ];
        let toast, timer;
        const react = () => {
            toast?.remove();
            toast = Object.assign(document.createElement("div"), { className: "meme-toast", textContent: pick(jokes) });
            document.body.append(toast);
            clearTimeout(timer);
            timer = setTimeout(() => toast.remove(), 2600);
            if (muted()) return;
            try { audio ||= new AudioContext(); audio.resume(); pick(sounds)(); } catch {}
        };
        document.addEventListener("DOMContentLoaded", () => {
            document.body.style.position = "relative";
            ["BRUH", "SUS", "L + RATIO", "SKILL ISSUE", "CERTIFIED CLASSIC", "NPC DETECTED", "WHO LET BRO COOK", "TOUCH GRASS", "REAL", "NO CAP", "EMOTIONAL DAMAGE", "IT RUNS DOOM?"]
                .forEach((text, i) => document.body.append(Object.assign(document.createElement("button"), {
                    type: "button", className: "sticker", textContent: text,
                    style: `${i % 2 ? "right" : "left"}:${4 + i * 7 % 30}px;top:${6 + i * 7.6}%;rotate:${(i % 5 - 2) * 7}deg` })));
            const mute = Object.assign(document.createElement("button"), { type: "button" });
            const label = () => mute.textContent = muted() ? "MEME SOUNDS: OFF" : "MEME SOUNDS: ON";
            mute.style.cssText = "position:fixed;left:10px;bottom:10px;z-index:95;font:900 13px Impact,sans-serif;background:#fff;color:#000;border:3px solid #000;padding:6px 10px;cursor:pointer";
            mute.onclick = () => { try { localStorage.setItem("tash-mute", muted() ? "0" : "1"); } catch {} label(); };
            label();
            document.body.append(mute);
            document.addEventListener("click", event => {
                if (event.target !== mute && event.target.closest("button, a, .feature, .os-card")) react();
            });
        });
    }

    if (mods.includes("meme") && !oldPage) {
        const words = [["CONTROL YOUR", "GLOW UP YOUR"], ["ENVIRONMENT.", "SETUP FR."], ["DOWNLOAD", "YOINK"], ["Download", "Yoink"],
            ["Features", "Flexes"], ["Plugins", "DLC"], ["PLUGINS", "DLC"], ["Wiki", "Lore"], ["Account", "Aura"],
            ["Release notes", "The tea"], ["Changelog", "What bro cooked"], ["Built for your workflow.", "Built different."],
            ["System Monitoring", "PC Stalking"], ["Service Management", "Babysitting Services"], ["Terminal First", "Grass Never"],
            ["VIEW SOURCE CODE", "PEEK THE SAUCE"], ["ALL RELEASES", "THE WHOLE LORE"], ["Who’s here", "Who pulled up"],
            ["Docker Control", "Container Zoo"], ["App Catalog", "Loot Box"], ["Device Map", "Where Y’all At"], ["GitHub", "The Hub (no, the other one)"], [/\bYour\b/g, "Ur"], [/\byour\b/g, "ur"], [/\bYou\b/g, "U"], [/\byou\b/g, "u"]];
        const swap = root => {
            const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
            for (let node = walk.nextNode(); node; node = walk.nextNode()) {
                // Never rewrite code, notes, or anything visitors typed
                if (node.parentElement?.closest("script, style, pre, select, .notes, .wiki-page, .map-node, .term-screen")) continue;
                let text = node.nodeValue;
                words.forEach(([from, to]) => text = text.replace(from, to));
                if (text !== node.nodeValue) node.nodeValue = text;
            }
        };
        document.addEventListener("DOMContentLoaded", () => {
            swap(document.body);
            new MutationObserver(list => list.forEach(change => change.addedNodes.forEach(node =>
                node.nodeType === 1 && swap(node)))).observe(document.body, { childList: true, subtree: true });
        });
    }

    if (look === "rkmuob" && !oldPage) {
        const root = document.documentElement;
        root.dataset.look = "hacker";
        ["#000000", "#031103", "#39ff6a", "#0f8a32", "#b6ffc6", "#4fbf6b", "#0f5a24"]
            .forEach((c, i) => root.style.setProperty("--h" + i, c));
        const style = document.createElement("style");
        const on = "html[data-look]:not([data-secret])"; // a Konami theme still wins
        style.textContent = `
        ${on} { --bg: var(--h0); --panel: var(--h1); --panel2: var(--h1); --purple: var(--h2); --purple2: var(--h3); --text: var(--h4); --muted: var(--h5); --border: var(--h6); --green: var(--h2); }
        ${on} body, ${on} nav, ${on} .hero { background-color: var(--h0); color: var(--h4); }
        ${on} .term, ${on} .term pre { background-color: var(--h0); border-color: var(--h3); color: var(--h4); }
        ${on} .term-bar, ${on} .bar, ${on} a.primary, ${on} .button.primary { background: var(--h3); border-color: var(--h3); color: #fff; }
        ${on} h1, ${on} h1 span { color: var(--h2); text-shadow: 5px 5px 0 var(--h6); }
        ${on} .button, ${on} .os-card, ${on} .feature, ${on} .download-panel, ${on} .notes, ${on} .term { box-shadow: 6px 6px 0 var(--h6); }
        ${on} .os-card.active { background: var(--h6); }`;
        document.head.append(style);
    }

    // Frozen: icy all year, Christmas in December (the visitor's own calendar)
    if (look === "frozen" && !oldPage) {
        const xmas = new Date().getMonth() === 11;
        const [bg, panel, line, main, strong, text, soft] = xmas
            ? ["#0d2b1d", "#14402b", "#e8d9a0", "#ff6b6b", "#b3202a", "#fffaf0", "#cfe8d6"]
            : ["#eaf6ff", "#ffffff", "#9fd0f0", "#0f6ca8", "#1583c4", "#0b2f4a", "#416884"];
        const style = document.createElement("style");
        style.textContent = `
        html, html[data-secret] { --bg: ${bg}; --panel: ${panel}; --panel2: ${panel}; --border: ${line}; --purple: ${main}; --purple2: ${strong}; --text: ${text}; --muted: ${soft}; --green: ${main}; }
        body, body .hero, body nav:not(.wiki-sidebar) { background-color: ${bg} !important; color: ${text}; }
        body .hero { background-image: none !important; }
        body :is(.feature, .os-card, .download-panel, .notes, .asset, .button, .setup, .secret, .mapwin, .invite, #mode, #look, main > a, .wiki-sidebar) { background: ${panel} !important; color: ${text} !important; border-color: ${line} !important; border-radius: 10px; box-shadow: 4px 4px 0 ${line} !important; }
        body :is(.setup input, .setup pre) { background: ${bg} !important; color: ${text} !important; border: 2px solid ${line} !important; }
        body h1, body h1 span { color: ${main} !important; text-shadow: none !important; }
        body :is(.term-bar, .secret header, .mapwin header, .invite header, .ticker, .button.primary) { background: ${strong} !important; color: #fff !important; }
        body .mapwin svg { background: ${xmas ? "#08170f" : "#bfe3fa"}; }
        body .mapwin path { fill: ${panel}; stroke: ${main}; }`;
        // Paint over every leftover purple, then decorate for December
        style.textContent += `
        body .hero, body nav:not(.wiki-sidebar) { border-color: ${line} !important; }
        body :is(.hero h1, h2, h3, .logo) { text-shadow: none !important; }
        body h2::after, body .logo::before { display: none !important; }
        body :is(.term, .term-tabs, .win-bar, .notes, .map-node, .map-zoom button, .category-title, .row) { border-color: ${line} !important; }
        body .term { box-shadow: 8px 8px 0 ${line} !important; }
        body :is(.eyebrow, .section-label, .feature-number, .category-title, .asset-download, .version, .notes a) { color: ${main} !important; }
        body .asset:hover { background: ${bg} !important; box-shadow: inset 6px 0 0 ${main} !important; }
        body .term-tabs button[aria-pressed="true"], body .channels button[aria-pressed="true"] { background: ${strong} !important; color: #fff !important; }
        body .win-grip { background: linear-gradient(135deg, transparent 50%, ${main} 50%) !important; }
        ${xmas ? `
        body .hero { background-image: radial-gradient(#ffffff55 1.5px, transparent 2px) !important; background-size: 34px 34px !important; }
        body :is(.term-bar, .secret header, .mapwin header, .invite header, .ticker) { background: repeating-linear-gradient(45deg, #b3202a 0 14px, #e9e4da 14px 20px, #b3202a 20px 34px) !important; text-shadow: 1px 1px 2px #000, 0 0 4px #000; }
        body :is(.feature, .os-card, .download-panel, .notes, .setup, .secret, .mapwin) { border-top: 8px solid #fff !important; }
        .lights { position: fixed; left: 0; right: 0; top: 0; height: 14px; z-index: 60; pointer-events: none; border-top: 2px solid #1c7a45; background: radial-gradient(circle at 12px 8px, #ff4d4d 5px, transparent 6px), radial-gradient(circle at 44px 8px, #ffd43b 5px, transparent 6px), radial-gradient(circle at 76px 8px, #4dabf7 5px, transparent 6px), radial-gradient(circle at 108px 8px, #51cf66 5px, transparent 6px); background-size: 128px 14px; }
        .deco { position: absolute; z-index: 1; width: 72px; pointer-events: none; }
        body .hero { background-color: transparent !important; }
        .deco.ascii { color: #7ee0a0; }
        .xmas-banner { display: block; text-align: center; white-space: pre; overflow: hidden; font: 700 15px/1.6 monospace; color: #ffd43b; }
        @media (max-width: 900px) { .deco { width: 34px; opacity: .45; } }` : ""}`;
        document.head.append(style);
        // Christmas decorations, all ASCII and all still
        document.addEventListener("DOMContentLoaded", () => {
            if (!xmas) return;
            document.body.style.position = "relative";
            document.body.append(picture("lights", ""));
            const things = [[treeArt, TREE], [snowmanArt, SNOWMAN], [treeArt, TREE], [giftArt, GIFT]];
            for (let i = 0; i < 18; i++)
                document.body.append(picture("deco", things[i % 4][0],
                    `${i % 2 ? "right" : "left"}:${6 + i * 7 % 18}px;top:${5 + i * 5.1}%`, things[i % 4][1]));
            document.querySelectorAll("section").forEach(section => {
                const banner = picture("xmas-banner", "");
                banner.textContent = drawn ? "MERRY TASHMAS" : "*  ~  o  ~  *  ~  MERRY TASHMAS  ~  *  ~  o  ~  *";
                section.prepend(banner);
            });
        });
        // Slow snow, no flashing
        document.addEventListener("DOMContentLoaded", () => {
            if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            for (let i = 0; i < 24; i++) {
                const flake = document.createElement("div");
                flake.textContent = "*";
                flake.style.cssText = `position:fixed;top:0;left:${Math.random() * 100}vw;z-index:-1;pointer-events:none;font:${12 + i % 3 * 4}px monospace;color:${xmas ? "#fff" : "#6bb8e8"}`;
                document.body.append(flake);
                flake.animate([{ translate: "0 -20px" }, { translate: `${i % 2 ? 40 : -40}px 100vh` }],
                    { duration: 12000 + i * 500, delay: -i * 900, iterations: Infinity });
            }
        });
    }

    if (look === "furry" && !oldPage) {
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
        /* no sharp corners anywhere */
        html[data-mode="furry"] body *:not(svg *) { border-radius: 16px !important; }
        html[data-mode="furry"] :is(.setup, .secret, .mapwin, .invite, .setup-body) { background: #fff0f7 !important; color: #4a1636 !important; border-color: #e0559c !important; }
        html[data-mode="furry"] :is(.setup pre, .setup input, .secret pre, .invite input, .map-node, .setup-body pre) { background: #ffe0f0 !important; color: #7a1f56 !important; border-color: #f2a6cf !important; }
        html[data-mode="furry"] :is(.term-bar, .secret header, .mapwin header, .invite header, .ticker) { background: #e0559c !important; color: #fff !important; border-color: #e0559c !important; }
        html[data-mode="furry"] :is(.map-info button, .map-zoom button, .invite .actions button, #mode, #look) { background: #ffd3ea !important; color: #7a1f56 !important; border: 2px solid #e0559c !important; box-shadow: 4px 4px 0 #f7b8da !important; }
        html[data-mode="furry"] .mapwin svg { background: #ffd9ec; }
        html[data-mode="furry"] .mapwin path { fill: #fffafd; stroke: #e0559c; }
        html[data-mode="furry"] .mapwin path:hover { fill: #ffc2e2; }
        html[data-mode="furry"] .map-count { color: #c2367f; }
        /* hover stays pink */
        html[data-mode="furry"] :is(.asset, .os-card, .feature, .button:not(.primary)):hover { background: #ffc2e2 !important; color: #4a1636 !important; border-color: #e0559c !important; }
        html[data-mode="furry"] .asset:hover { box-shadow: inset 6px 0 0 #e0559c !important; }
        /* 404 page: terminal and buttons */
        html[data-mode="furry"] main > .term, html[data-mode="furry"] main > .term pre { background: #fff0f7 !important; color: #7a1f56 !important; border-color: #e0559c !important; }
        html[data-mode="furry"] main > .term .bar { background: #e0559c !important; color: #fff !important; }
        html[data-mode="furry"] main > a { background: #ffd3ea !important; color: #7a1f56 !important; border-color: #e0559c !important; box-shadow: 5px 5px 0 #f7b8da !important; font-family: "Comic Sans MS", "Chalkboard SE", cursive; }
        html[data-mode="furry"] main > a.primary { background: #e0559c !important; color: #fff !important; }
        html[data-mode="furry"] main > a:hover { background: #ffc2e2 !important; color: #4a1636 !important; }
        html[data-mode="furry"] body { position: relative; }
        .side-cat { position: absolute; z-index: 1; width: 70px; pointer-events: none; }
        @media (max-width: 900px) { .side-cat { width: 34px; opacity: .45; } }
        /* cats */
        html[data-mode="furry"] :is(.feature, .os-card, .download-panel)::before { ${drawn
            ? `content: ""; display: block; flex-shrink: 0; width: 46px; height: 46px; margin-bottom: 4px; background: url("data:image/svg+xml,${encodeURIComponent(catArt("#f6a5c8"))}") center / contain no-repeat;`
            : `content: "/\\\\_/\\\\  =^.^="; display: block; white-space: pre; font: 700 12px monospace; color: #e0559c;`} }
        .ascii { white-space: pre; width: auto !important; font: 700 13px/1.15 monospace; color: #c2367f; text-align: left; }
        .kitty { position: fixed; z-index: 30; pointer-events: none; }
        .kitty-row { display: flex; justify-content: center; flex-wrap: wrap; gap: 14px; margin-bottom: 14px; }`;
        document.head.append(kitty);

        document.addEventListener("DOMContentLoaded", () => {
            // Painted onto the page, so they scroll away with it
            for (let i = 0; i < 28; i++) {
                const side = i % 2 ? "right" : "left";
                document.body.append(picture("side-cat", anyCat(i + (i >> 3)),
                    `${side}:${2 + (i * 13) % 34}px;top:${3 + i * 3.4}%;rotate:${(i % 5 - 2) * 6}deg`,
                    FACES[(i + (i >> 2)) % FACES.length]));
            }
            document.querySelectorAll("section, main").forEach((part, n) => {
                const row = picture("kitty-row", "", "", ["=^..^=   =^..^=   =^..^=", "~(=^.^)   (^.^=)~", "/\\_/\\   /\\_/\\   /\\_/\\"][n % 3]);
                if (drawn) for (let i = 0; i < 3; i++) row.append(picture("", anyCat(i + n), "width:44px"));
                part.prepend(row);
            });
            ["0s"].forEach((delay, i) => {
                const walker = picture("kitty", anyCat(i * 2), "bottom:0;left:0" + (drawn ? ";width:56px" : ""), "=^._.^=~ nya");
                document.body.append(walker);
                walker.animate([{ translate: "-80px 0" }, { translate: "100vw 0" }],
                    { duration: 21000, delay: i * -7000, iterations: Infinity });
            });
        });
    }
    if (window !== window.top) return; // not inside the Snake or demo frames

    document.addEventListener("DOMContentLoaded", () => {
        if (oldPage) return;
        const links = document.querySelector(".nav-links");
        // One "Settings" button holds mode, theme, modifiers and language
        let settings = null;
        if (links) {
            links.style.cssText += "flex-wrap:nowrap;align-items:center;overflow-x:auto;min-width:0;white-space:nowrap";
            links.parentElement.style.cssText += "flex-wrap:nowrap;gap:14px";
            settings = document.createElement("details");
            settings.id = "settings";
            settings.innerHTML = "<summary>Settings</summary><div></div>";
            links.after(settings);
            document.addEventListener("click", event => {
                if (!settings.contains(event.target)) settings.open = false;
            });
        }
        let placed = 0;
        const menu = (id, label, key, value, options) => {
            const select = document.createElement("select");
            select.id = id;
            select.setAttribute("aria-label", label);
            options.forEach(([v, text]) => select.add(new Option(text, v, false, v === value)));
            select.onchange = () => {
                try {
                    localStorage.setItem(key, select.value);
                    sessionStorage.removeItem("tash-windows");
                } catch {}
                window.tashSwitching = true; // don't save open windows on the way out
                location.reload();
            };
            if (settings) settings.lastElementChild.append(select);
            else {
                select.style.cssText = `position:fixed;top:${12 + 44 * placed++}px;right:12px;z-index:60`;
                document.body.append(select);
            }
        };
        if (admin) menu("mode", "Mode", "tash-mode", mode, [["pro", "Professional"], ["normal", "Normal"], ["fun", "Full"]]
            .concat(full ? [["fulladmin", "Full Admin...?"]] : [],
            owner ? [["owner", "Owner..?"]] : locked ? [["owner", "[LOCKED] Owner..?"]] : []));
        const picker = document.getElementById("mode");
        if (picker && locked && !owner) {
            // The lock is only as strong as this attribute. Inspect it...
            picker.setAttribute("owner", "false");
            const change = picker.onchange;
            picker.onchange = () => {
                if (picker.value !== "owner") return change();
                alert("Sorry You Don't Have Access To This Mode");
                picker.value = mode;
            };
            new MutationObserver(() => {
                if (picker.getAttribute("owner") !== "true") return;
                try {
                    localStorage.setItem("tash-owner", "1");
                    localStorage.setItem("tash-mode", "owner");
                } catch {}
                location.reload();
            }).observe(picker, { attributes: true, attributeFilter: ["owner"] });
        }
        const flag = key => { try { return localStorage.getItem("tash-" + key) === "1"; } catch { return false; } };
        const available = [["noascii", "No ASCII", noascii], ["meme", "Meme words", memes],
            ["nonewyear", "New Year Disabled", flag("nonewyear")], ["fireworks", "Fireworks", flag("ny2027")], ["nolore", "No Lore", flag("nolore")]].filter(m => m[2]);
        if (available.length && mode !== "pro") {
            const box = document.createElement("details");
            box.id = "mods";
            box.innerHTML = "<summary>Modifiers</summary><div></div>";
            available.forEach(([id, label]) => {
                const row = document.createElement("label");
                const check = Object.assign(document.createElement("input"), { type: "checkbox", checked: mods.includes(id) });
                check.onchange = () => {
                    const next = check.checked ? [...mods, id] : mods.filter(m => m !== id);
                    try { localStorage.setItem("tash-mods", JSON.stringify(next)); } catch {}
                    window.tashSwitching = true;
                    location.reload();
                };
                if (id === "fireworks" && look === "2027") { // the theme already has them
                    check.disabled = true;
                    row.style.opacity = ".45";
                }
                row.append(check, " " + label);
                box.lastElementChild.append(row);
            });
            if (settings) settings.lastElementChild.append(box);
            else {
                box.style.cssText = `position:fixed;top:${12 + 44 * placed++}px;right:12px;z-index:60`;
                document.body.append(box);
            }
        }
        // Every language, through Google's page translator
        const codes = "en af sq am ar hy as ay az bm eu be bn bho bs bg ca ceb ny zh-CN zh-TW co hr cs da dv doi nl eo et ee tl fi fr fy gl ka de el gn gu ht ha haw iw hi hmn hu is ig ilo id ga it ja jw kn kk km rw gom ko kri ku ckb ky lo la lv ln lt lg lb mk mai mg ms ml mt mi mr mni-Mtei lus mn my ne no or om ps fa pl pt pa qu ro ru sm sa gd nso sr st sn sd si sk sl so es su sw sv tg ta tt te th ti ts tr tk ak uk ur ug uz vi cy xh yi yo zu".split(" ");
        const nameOf = code => {
            const real = { iw: "he", jw: "jv" }[code] || code;
            try { return new Intl.DisplayNames([real], { type: "language" }).of(real); } catch { return code; }
        };
        const current = document.cookie.match(/googtrans=\/en\/([\w-]+)/)?.[1] || "en";
        const lang = document.createElement("select");
        lang.id = "lang";
        lang.className = "notranslate";
        lang.setAttribute("aria-label", "Language");
        codes.forEach(code => lang.add(new Option(nameOf(code), code, false, code === current)));
        lang.onchange = () => {
            document.cookie = lang.value === "en" ? "googtrans=; path=/; max-age=0" : `googtrans=/en/${lang.value}; path=/`;
            location.reload();
        };
        if (settings) settings.lastElementChild.append(lang);
        else if (links) links.append(lang);
        if (current !== "en") {
            const holder = Object.assign(document.createElement("div"), { id: "gtr", hidden: true });
            document.body.append(holder);
            document.querySelectorAll("pre, .term-screen, .map-node, .logo").forEach(el => el.classList.add("notranslate"));
            window.tashTranslate = () => new google.translate.TranslateElement({ pageLanguage: "en" }, "gtr");
            document.head.append(Object.assign(document.createElement("script"),
                { src: "https://translate.google.com/translate_a/element.js?cb=tashTranslate" }));
        }
        if (admin || uwu || retro || frozen || memes || locked || flag("ny2027")) menu("look", "Theme", "tash-look", look, [["default", "Default theme"]]
            .concat(uwu ? [["furry", "Furry Mode"]] : [], retro ? [["retro", "Retro"]] : [], locked ? [["rkmuob", "Hacker"]] : [], flag("ny2027") ? [["2027", "2027"]] : [], memes ? [["meme", "Meme"]] : [],
                frozen ? [["frozen", new Date().getMonth() === 11 ? "Frozen (Xmas)" : "Frozen"]] : []));
    });

    // Open dialogs as normal floating windows, so the page stays usable
    HTMLDialogElement.prototype.showModal = function () {
        // Float it before opening, or focusing it scrolls the page to the bottom
        this.classList.add("win");
        this.show();
    };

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
    #mod { order: 101; font: 700 12px monospace; background: #18181f; color: #eeeef5; border: 2px solid #8b5cf6; padding: 6px 8px; cursor: pointer; }
    #look { order: 100; font: 700 12px monospace; background: #18181f; color: #eeeef5; border: 2px solid #8b5cf6; padding: 6px 8px; cursor: pointer; }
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
// New Year 2027: countdown, fireworks, sound and the limited "2027" theme
(() => {
    if (window !== window.top) return;
    const get = key => { try { return localStorage.getItem("tash-" + key); } catch { return null; } };
    const midnight = new Date(2027, 0, 1).getTime(); // the visitor's own midnight
    const auto = Date.now() >= midnight - 12 * 3600000 && Date.now() < midnight + 86400000;
    const mods = window.tashMods || [];
    const party = window.tashLook === "2027";
    const show = auto && !mods.includes("nonewyear");
    if (!show && !party && !mods.includes("fireworks")) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let muted = get("mute") === "1", audio = null, launch = () => {};

    // Browsers only allow sound after a click or key press
    const wake = () => { try { audio ||= new AudioContext(); audio.resume(); } catch {} };
    addEventListener("pointerdown", wake);
    addEventListener("keydown", wake);
    function boom(big) {
        if (muted || !audio || audio.state !== "running" || document.hidden) return;
        const length = audio.sampleRate * (big ? 1.4 : .8) | 0;
        const buffer = audio.createBuffer(1, length, audio.sampleRate), data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) // a thump that fades, with crackle
            data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3 * (Math.random() < .03 ? 2.5 : 1);
        const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
        source.buffer = buffer;
        filter.type = "lowpass";
        filter.frequency.value = big ? 900 : 1900;
        gain.gain.value = big ? .3 : .15;
        source.connect(filter).connect(gain).connect(audio.destination);
        source.start();
    }

    // Shells with gravity and drag: peony, willow, ring and crackle
    function fireworks() {
        const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
        if (!ctx) return;
        canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:45;pointer-events:none";
        document.body.append(canvas);
        const size = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
        size();
        addEventListener("resize", size);
        const hues = [2, 28, 45, 130, 195, 225, 275, 325], TAU = Math.PI * 2;
        let rockets = [], stars = [], last = 0, before = 0;
        const star = (x, y, vx, vy, hue, life, more) => stars.length < 1800 &&
            stars.push({ x, y, vx, vy, hue, life, age: 0, drag: .965, g: .045, light: 62, width: 2.2, ...more });
        launch = () => rockets.push({ x: innerWidth * (.1 + Math.random() * .8), y: innerHeight + 5,
            vx: (Math.random() - .5) * 1.4, vy: -Math.sqrt(.18 * innerHeight * (.55 + Math.random() * .35)),
            hue: hues[Math.random() * hues.length | 0], type: Math.random() * 4 | 0 });
        function burst(r) {
            const willow = r.type === 1, ring = r.type === 2, power = 3.6 + Math.random() * 3;
            const second = Math.random() < .4 ? hues[Math.random() * hues.length | 0] : r.hue;
            const count = ring ? 70 : 150;
            for (let i = 0; i < count; i++) {
                const angle = ring ? i / count * TAU : Math.random() * TAU, depth = Math.random() * 2 - 1;
                const v = ring ? power : power * Math.sqrt(1 - depth * depth) * (.9 + Math.random() * .2); // a sphere seen flat
                star(r.x, r.y, Math.cos(angle) * v, Math.sin(angle) * v * (ring ? .45 : 1),
                    willow ? 40 : i % 3 ? r.hue : second, (willow ? 150 : 75) + Math.random() * 45,
                    willow ? { drag: .982, g: .028, light: 70, width: 1.4 } : { crackle: r.type === 3 && i % 5 === 0 });
            }
            boom();
        }
        const frame = time => {
            const dt = Math.min(2.5, (time - (before || time)) / 16.7) || 1;
            before = time;
            const busy = party || (show && Date.now() >= midnight);
            if (time - last > (busy ? 650 : 1800) * (.6 + Math.random())) { last = time; launch(); }
            ctx.globalCompositeOperation = "destination-out"; // trails melt away
            ctx.fillStyle = "rgba(0,0,0,.18)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.globalCompositeOperation = "lighter"; // overlapping light adds up
            ctx.lineCap = "round";
            const line = (x1, y1, x2, y2, colour, width) => {
                ctx.strokeStyle = colour;
                ctx.lineWidth = width;
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            };
            rockets = rockets.filter(r => {
                const x = r.x, y = r.y;
                r.vy += .09 * dt;
                r.x += r.vx * dt;
                r.y += r.vy * dt;
                line(x, y, r.x, r.y, "#ffe9b0", 2.5);
                star(r.x, r.y, (Math.random() - .5) * .8, Math.random(), 38, 16, { width: 1, light: 70 });
                if (r.vy < -.6) return true;
                burst(r);
                return false;
            });
            stars = stars.filter(p => {
                const x = p.x, y = p.y, slow = p.drag ** dt;
                p.vx *= slow;
                p.vy = p.vy * slow + p.g * dt;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.age += dt;
                const left = 1 - p.age / p.life;
                if (left <= 0) {
                    if (p.crackle) for (let i = 0; i < 5; i++)
                        star(p.x, p.y, Math.random() * 3 - 1.5, Math.random() * 3 - 1.5, 48, 14, { light: 85, width: 1 });
                    return false;
                }
                // white-hot at first, then its colour, then fading
                line(x, y, p.x, p.y, `hsla(${p.hue},100%,${left > .85 ? 90 : p.light}%,${Math.min(1, left * 1.6)})`, p.width);
                return true;
            });
            requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
    }

    if (party) {
        const style = document.createElement("style");
        style.textContent = `
        html, html[data-secret] { --bg: #0b0a2a; --panel: #17144a; --panel2: #221c66; --border: #ffd43b; --purple: #ffd43b; --purple2: #d6336c; --text: #fff8e1; --muted: #c9c2ff; --green: #63e6be; }
        body { background: radial-gradient(#ffd43b 2px, transparent 3px) 0 0 / 90px 90px, radial-gradient(#ff6b9d 2px, transparent 3px) 30px 45px / 110px 110px, radial-gradient(#4dabf7 2px, transparent 3px) 60px 20px / 130px 130px, #0b0a2a !important; color: #fff8e1; }
        body .hero { background: transparent !important; }
        body nav:not(.wiki-sidebar) { background: #0b0a2a !important; border-color: #ffd43b !important; }
        body :is(.feature, .os-card, .download-panel, .notes, .asset, .button, .setup, .secret, .mapwin, .wiki-sidebar, main > a) { background: #17144a !important; color: #fff8e1 !important; border: 3px solid #ffd43b !important; border-radius: 14px; box-shadow: 6px 6px 0 #d6336c !important; }
        body :is(h1, h1 span) { color: #ffd43b !important; text-shadow: 3px 3px 0 #d6336c, 6px 6px 0 #1c7ed6 !important; }
        body h2 { color: #ffd43b !important; }
        body h2::before { content: "* "; } body h2::after { content: " *"; display: inline; background: none; box-shadow: none; }
        body :is(.term-bar, .secret header, .mapwin header, .ticker, .button.primary) { background: linear-gradient(90deg, #d6336c, #7048e8, #1c7ed6, #2b8a3e) !important; color: #fff !important; }
        .bunting { position: fixed; top: 0; left: 0; right: 0; height: 20px; display: flex; z-index: 55; pointer-events: none; }
        .bunting i { flex: 1; clip-path: polygon(0 0, 100% 0, 50% 100%); }
        .balloon { position: absolute; width: 30px; height: 38px; border-radius: 50%; z-index: 1; pointer-events: none; }
        .balloon::after { content: ""; position: absolute; top: 38px; left: 15px; width: 1px; height: 34px; background: #fff8; }
        .big-year { display: block; text-align: center; font: 900 clamp(70px, 18vw, 220px)/1 Impact, sans-serif; color: #ffd43b; text-shadow: 6px 6px 0 #d6336c, 12px 12px 0 #1c7ed6; }
        @media (max-width: 900px) { .balloon { opacity: .35; width: 18px; height: 24px; } .balloon::after { top: 24px; left: 9px; } }`;
        document.head.append(style);
    }

    document.addEventListener("DOMContentLoaded", () => {
        const colors = ["#ff6b9d", "#ffd43b", "#4dabf7", "#51cf66", "#b197fc"];
        if (party) {
            const bunting = document.createElement("div");
            bunting.className = "bunting";
            for (let i = 0; i < 32; i++)
                bunting.append(Object.assign(document.createElement("i"), { style: "background:" + colors[i % 5] }));
            document.body.append(bunting);
            document.body.style.position = "relative";
            for (let i = 0; i < 22; i++) {
                const balloon = document.createElement("div");
                balloon.className = "balloon";
                balloon.style.cssText = `background:${colors[i % 5]};${i % 2 ? "right" : "left"}:${8 + i * 11 % 40}px;top:${4 + i * 4.2}%`;
                document.body.append(balloon);
                if (!calm) balloon.animate([{ translate: "0 0" }, { translate: "0 -16px" }],
                    { duration: 2600 + i * 90, direction: "alternate", iterations: Infinity, easing: "ease-in-out" });
            }
            document.querySelector(".hero .container, main")?.prepend(
                Object.assign(document.createElement("div"), { className: "big-year", textContent: "2027", style: "grid-column:1/-1" }));
        }
        if (!calm) fireworks();

        const button = document.createElement("button");
        button.type = "button";
        const label = () => button.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
        button.style.cssText = "font:700 11px monospace;background:#000;color:#ffd43b;border:2px solid #ffd43b;padding:6px 8px;cursor:pointer;flex-shrink:0;white-space:nowrap";
        button.onclick = () => {
            muted = !muted;
            try { localStorage.setItem("tash-mute", muted ? "1" : "0"); } catch {}
            label();
        };
        label();
        const links = document.querySelector(".nav-links");
        if (links) links.after(button);
        else {
            button.style.cssText += ";position:fixed;top:12px;left:12px;z-index:60";
            document.body.append(button);
        }

        if (!show) return;
        const bar = document.createElement("div");
        bar.id = "countdown";
        bar.setAttribute("role", "timer");
        bar.style.cssText = "position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:48;white-space:nowrap;padding:10px 18px;background:#0b0a2a;color:#ffd43b;border:3px solid #ffd43b;box-shadow:5px 5px 0 #d6336c;font:700 clamp(13px,3.6vw,22px) monospace";
        document.body.append(bar);
        let done = Date.now() >= midnight;
        const tick = () => {
            const left = midnight - Date.now();
            if (left > 0) {
                const parts = [left / 3600000, left / 60000 % 60, left / 1000 % 60];
                bar.textContent = "NEW YEAR 2027 IN " + parts.map(n => String(Math.floor(n)).padStart(2, "0")).join(":");
                return;
            }
            bar.textContent = "HAPPY NEW YEAR 2027!";
            if (!done) { // the moment itself
                done = true;
                for (let i = 0; i < 16; i++) setTimeout(() => { launch(); boom(true); }, i * 220);
            }
        };
        tick();
        setInterval(tick, 1000);
    });
})();
