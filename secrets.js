// Hidden commands, shared by index.html and 404.html
(() => {
    if (window.tashMode === "pro") return; // no easter eggs in Professional
    const root = document.documentElement;
    const old = document.body.dataset.page === "retro"; // the hidden old 404
    const noLore = (window.tashMods || []).includes("nolore");
    const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
    const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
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
                revert.style.cssText = "position:fixed;top:56px;right:12px";
                document.body.append(revert);
            }
        }
        try { localStorage.setItem("tash-theme", colors ? name : ""); } catch {}
    }
    // Unlocked themes reach the main page only in Fun
    if (!old && (window.tashFull || !document.getElementById("hero-download")))
        try { apply(localStorage.getItem("tash-theme")); } catch {}

    // Secrets can only be summoned on the 404 page. Open windows still follow
    const canSummon = !document.getElementById("hero-download");

    function open(title, text, choices = []) {
        const box = document.createElement("dialog");
        box.className = "secret";
        box.innerHTML = '<header><span></span><button type="button" aria-label="Close">X</button></header><pre></pre><div class="choices"></div>';
        box.querySelector("span").textContent = title;
        box.querySelector("pre").textContent = text;
        box.querySelector("header button").onclick = () => box.close();
        box.addEventListener("close", () => box.remove());
        box.dataset.restore = JSON.stringify({ kind: "text", title, text });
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

    function neofetch() {
        const ua = navigator.userAgent;
        const pick = list => list.find(([, test]) => test.test(ua))?.[0] || "Unknown";
        const os = pick([["Android", /Android/], ["iOS", /iPhone|iPad|iPod/], ["Windows", /Windows/],
            ["macOS", /Mac/], ["FreeBSD", /FreeBSD/], ["Linux", /Linux/]]);
        const browser = pick([["Edge", /Edg/], ["Opera", /OPR/], ["Firefox", /Firefox|FxiOS/],
            ["Chrome", /Chrome|CriOS/], ["Safari", /Safari/]]);
        return `${logo}

  OS       ${os}
  Browser  ${browser}
  Screen   ${screen.width}x${screen.height}
  Window   ${innerWidth}x${innerHeight}
  Time     ${new Date().toLocaleTimeString()}
  Theme    ${root.dataset.secret || "default"}`;
    }

    const coffee = `      ( (
       ) )
    ........
    |      |]
    \\      /
     '----'

  418: I'm a teapot`;

    // Uses the visitor's own clock: 11 PM to 5 AM
    const late = () => new Date().getHours() >= 23 || new Date().getHours() < 5;
    const sleepy = () => `It's ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}. Go to sleep.`;

    function snake() {
        open("TASH — you found it", "");
        const box = [...document.querySelectorAll("dialog.secret")].pop();
        box.dataset.restore = '{"kind":"snake"}';
        const frame = document.createElement("iframe");
        frame.src = base + "404.html?snake";
        frame.title = "Snake";
        frame.style.cssText = "width:100%;height:min(520px, 70vh);border:0";
        box.querySelector("pre").replaceWith(frame);
        frame.onload = () => frame.focus();
    }

    // Click the big 404 7 times, with no long pauses
    let clicks = 0, lastClick = 0;
    canSummon && !old && document.querySelector("h1")?.addEventListener("click", () => {
        clicks = Date.now() - lastClick < 1500 ? clicks + 1 : 1;
        lastClick = Date.now();
        if (clicks === 7) {
            clicks = 0;
            snake();
        }
    });

    if (canSummon && !old && late() && window === window.top) {
        const note = document.createElement("button");
        note.type = "button";
        note.textContent = sleepy() + "  [X]";
        note.style.cssText = "position:fixed;bottom:16px;left:16px;z-index:40;padding:10px 14px;background:#09090d;color:#eeeef5;border:2px solid #8b5cf6;font:13px monospace;cursor:pointer";
        note.onclick = () => note.remove();
        document.body.append(note);
    }

    // The one that really "breaks" things: unlocks the Retro theme
    async function collapse() {
        const parts = [...document.querySelectorAll("body *:not(script):not(style)")].reverse();
        for (const part of parts) {
            part.remove();
            await new Promise(resolve => setTimeout(resolve, 250));
        }
        write("tash-retro", "1");
        write("tash-look", "retro");
        write("tash-broken", Date.now() + 6000 + Math.random() * 9000);
        try { sessionStorage.removeItem("tash-windows"); } catch {}
        window.tashSwitching = true;
        location.reload();
    }

    const has = key => read("tash-" + key) === "1";
    const footer2 = document.querySelector("footer");
    if (!noLore && footer2 && window.tashMode === "fulladmin" && window.tashLook === "retro" &&
        ["noascii", "meme"].every(m => window.tashMods.includes(m)) &&
        ["uwu", "retro", "frozen", "memes", "noascii"].every(has)) {
        const link = document.createElement("a");
        link.href = "/rkmuob";
        link.className = "notranslate";
        link.textContent = "D\u0337O NOT TR\u0338UST FULL SU\u0336DO PLEASE PLEASE PLEASE";
        link.style.cssText = "display:block;text-align:center;margin-top:30px;font:700 13px monospace;color:#000;text-shadow:2px 0 #f0f,-2px 0 #0ff";
        footer2.append(link);
    }

    // Furry + Full: something odd at the very end of the wiki sidebar
    const sidebar = document.getElementById("wiki-sidebar");
    if (!noLore && sidebar && window.tashLook === "furry" && window.tashFull) {
        const add = () => {
            if (document.getElementById("odd-sudo")) return;
            const link = document.createElement("button");
            link.id = "odd-sudo";
            link.type = "button";
            link.textContent = "S\u0337u\u0336d\u0338o\u0335";
            link.style.cssText = "display:block;margin-top:14px;background:none;border:0;cursor:pointer;font:700 15px monospace;color:#222;text-shadow:2px 0 #f0f,-2px 0 #0ff";
            link.onclick = () => { location.href = "/bodby"; };
            sidebar.append(link);
        };
        new MutationObserver(add).observe(sidebar, { childList: true });
        add();
    }

    // "Full Admin...?": edit this page, only in your own browser
    if (window.tashSudo && !old) {
        let tool = null;
        const bar = document.createElement("div");
        bar.id = "admin-bar";
        bar.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:150;display:flex;gap:6px;padding:8px;background:#000;border:2px solid #f87171";
        ["RENAME", "DELETE", "ADD", "RESET"].forEach(label => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = label;
            button.style.cssText = "font:700 12px monospace;background:#000;color:#f87171;border:1px solid #f87171;padding:4px 8px;cursor:pointer";
            button.onclick = () => {
                if (label === "RESET") return location.reload();
                tool = tool === label ? null : label;
                bar.querySelectorAll("button").forEach(b => b.style.background = b.textContent === tool ? "#450a0a" : "#000");
            };
            bar.append(button);
        });
        if (window.tashMode === "owner") {
            const panel = [
                ["NEW BUTTON", () => {
                    const text = window.prompt("Button text?");
                    if (!text) return;
                    const made = Object.assign(document.createElement("button"), { type: "button", className: "button", textContent: text });
                    made.onclick = () => window.alert(text);
                    document.querySelector("main, .hero .container")?.append(made);
                }],
                ["HEADLINE", () => {
                    const text = window.prompt("New headline?");
                    const title = document.querySelector("h1");
                    if (text && title) title.textContent = text;
                }],
                ["ACCENT", () => {
                    const color = `hsl(${Math.random() * 360 | 0} 80% 55%)`;
                    ["--purple", "--purple2"].forEach(v => document.documentElement.style.setProperty(v, color));
                }],
                ["HIDE SECTION", () => [...document.querySelectorAll("main > section")].find(x => !x.hidden)?.setAttribute("hidden", "")],
                ["EDIT PAGE", () => { document.designMode = document.designMode === "on" ? "off" : "on"; }]
            ];
            bar.style.flexWrap = "wrap";
            panel.forEach(([label, run]) => {
                const button = Object.assign(document.createElement("button"), { type: "button", textContent: label });
                button.style.cssText = "font:700 12px monospace;background:#000;color:#ffd43b;border:1px solid #ffd43b;padding:4px 8px;cursor:pointer";
                button.onclick = run;
                bar.append(button);
            });
        }
        document.body.append(bar);

        document.addEventListener("click", event => {
            const target = event.target;
            if (!tool || target.closest("#admin-bar, #mode, #look, dialog") || target === document.body) return;
            event.preventDefault();
            event.stopPropagation();
            if (tool === "DELETE") target.remove();
            else if (tool === "RENAME") {
                target.contentEditable = "true";
                target.focus();
            } else {
                const block = document.createElement("p");
                block.textContent = "new text (use RENAME to edit)";
                target.after(block);
            }
        }, true);
    }

    // Fake delete: hides the page piece by piece, then reloads it
    let wiping = false;
    async function wipe() {
        if (wiping) return;
        wiping = true;
        const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

        const log = document.createElement("pre");
        log.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:100;height:9.5em;overflow:hidden;margin:0;padding:10px 14px;background:#09090d;color:#f87171;border-top:2px solid #f87171;font:12px/1.5 monospace";
        document.body.append(log);
        const lines = [];
        const print = text => {
            lines.push(text);
            log.textContent = lines.slice(-5).join("\n");
        };

        const remove = async (file, elements, delay) => {
            print(`removed '/site/${file}'`);
            elements.forEach(element => element.remove());
            await sleep(delay);
        };
        const all = selector => [...document.querySelectorAll(selector)];

        window.scrollTo({ top: 0, behavior: "instant" });
        print("$ rm -rf /");
        await sleep(900);
        await remove("icon.png", all("img"), 700);
        // Losing the stylesheets leaves bare, broken-looking HTML
        await remove("theme.css", all('link[rel="stylesheet"]'), 1200);
        await remove("index.css", all("style"), 1500);

        // Then every piece of text goes, from the top down
        const parts = all("body *").filter(element =>
            !element.children.length && element !== log &&
            !element.matches("script, br") && element.textContent.trim());
        const pause = Math.min(120, 7000 / (parts.length || 1));
        for (const part of parts) {
            const name = part.id || part.textContent.trim().slice(0, 24).replace(/\s+/g, "_");
            await remove(name, [part], pause);
        }

        print("removed '/'");
        await sleep(900);
        document.body.replaceChildren();
        document.body.style.cssText = "margin:0;background:#fff";
        document.documentElement.style.background = "#fff";
        await sleep(2500);
        const message = document.createElement("div");
        message.style.cssText = "position:fixed;inset:0;display:grid;place-items:center;color:#000;font:700 28px monospace";
        message.textContent = "nice try bud";
        document.body.append(message);
        await sleep(2500);
        location.reload();
    }

    async function versions() {
        const out = open("TASH — versions", "Loading...");
        const win = out.closest("dialog");
        win.dataset.restore = '{"kind":"versions"}';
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

    // A pretend shell: the files only exist in this window
    const base = new URL(".", document.currentScript.src).href;
    const xterm = "https://cdn.jsdelivr.net/npm/@xterm/xterm@5.5.0/";

    async function shell(saved) {
        const box = document.createElement("dialog");
        box.className = "secret";
        box.style.width = "min(760px, 96vw)";
        box.innerHTML = '<header><span>TASH shell (pretend)</span><button type="button" aria-label="Close">X</button></header><div style="height:420px;padding:8px">Loading...</div>';
        const screen = box.lastElementChild;
        box.querySelector("button").onclick = () => box.close();
        box.dataset.restore = '{"kind":"shell"}';
        box.tashState = () => saved; // until the terminal has loaded
        document.body.append(box);
        box.showModal();

        if (!window.Terminal) {
            const css = document.createElement("link");
            css.rel = "stylesheet";
            css.href = xterm + "css/xterm.css";
            document.head.append(css);
            await new Promise((resolve, reject) => {
                const script = document.createElement("script");
                script.src = xterm + "lib/xterm.js";
                script.onload = resolve;
                script.onerror = reject;
                document.head.append(script);
            });
        }
        if (!box.isConnected) return;
        screen.textContent = "";
        const term = new window.Terminal({ cols: 80, rows: 24, fontSize: Math.max(8, Math.min(14, Math.floor(innerWidth / 52))) });
        term.open(screen);
        // Fill the window when it goes full screen
        new ResizeObserver(() => {
            const size = term.options.fontSize;
            if (screen.clientHeight) term.resize(
                Math.max(20, Math.floor((screen.clientWidth - 16) / (size * 0.61))),
                Math.max(5, Math.floor((screen.clientHeight - 16) / (size * 1.2))));
        }).observe(screen);

        const files = { "/": null, "/home": null, "/home/guest": null, "/home/guest/readme.txt": "Welcome! Try: tash --demo" };
        let cwd = "/home/guest", line = "", frame = null;
        const history = [];
        if (saved) {
            Object.keys(files).forEach(key => delete files[key]);
            Object.assign(files, saved.files);
            cwd = saved.cwd;
            history.push(...saved.history);
        }
        box.tashState = () => ({ files, cwd, history });

        // The old page has one mysterious file, different for every visitor
        ["help.txt", "pleasehelp.txt"].forEach(f => delete files["/home/guest/" + f]);
        if (old) {
            delete files["/home/guest/readme.txt"];
            let date = (read("tash-date") || "").split(" ").map(Number);
            if (date.length !== 3) {
                date = [1 + Math.random() * 28 | 0, 1 + Math.random() * 12 | 0, 1920 + Math.random() * 92 | 0];
                write("tash-date", date.join(" "));
            }
            const [d, m, y] = date;
            const suffix = d > 10 && d < 14 ? "th" : ["th", "st", "nd", "rd"][d % 10] || "th";
            const month = new Date(2000, m - 1, 1).toLocaleString("en", { month: "long" });
            const pass = read("tash-pass");
            if (pass) {
                delete files["/home/guest/help.txt"];
                delete files["/home/guest/pleasehelp.txt"];
                files["/home/guest/" + pass] = "use it.";
            } else if (read("tash-fulladmin") === "1") files["/home/guest/pleasehelp.txt"] = "do not trust the full sudo.";
            else files["/home/guest/help.txt"] = `${d}${suffix} ${month} ${y}`;
        }
        // Forget lore files carried over from an earlier window
        if (noLore) Object.keys(files)
            .filter(key => /^\/(var|sessions|archive|home\/(kai|mira|unknown|you))(\/|$)/.test(key))
            .forEach(key => delete files[key]);
        let secret = null; // password being typed
        let at = history.length;
        const say = text => term.write(text.replace(/\n/g, "\r\n") + "\r\n");
        const root2 = window.tashSudo && !old;
        const prompt = () => term.write(box.dataset.remote ? "\x1b[32mowner@phone\x1b[0m:~$ " : root2
            ? `\x1b[31msudo@tash\x1b[0m:${cwd}# `
            : `\x1b[35mguest@tash\x1b[0m:${cwd}$ `);
        const path = name => {
            const parts = [];
            (name.startsWith("/") ? name : `${cwd}/${name}`).split("/").forEach(p => {
                if (p === "..") parts.pop();
                else if (p && p !== ".") parts.push(p);
            });
            return "/" + parts.join("/");
        };
        const parent = p => p.slice(0, p.lastIndexOf("/")) || "/";
        const has = p => Object.hasOwn(files, p);
        const isDir = p => has(p) && files[p] === null;
        const list = () => say(Object.keys(files)
            .filter(p => p !== "/" && parent(p) === cwd)
            .map(p => p.split("/").pop() + (isDir(p) ? "/" : "")).join("  "));
        const make = (name, content) => {
            if (!name) return say("missing name");
            const p = path(name);
            if (!isDir(parent(p))) say("no such folder");
            else if (!has(p)) files[p] = content;
            else if (content === null) say("already exists");
        };

        const exit = () => {
            frame.remove();
            frame = null;
            screen.firstElementChild.style.display = "";
            prompt();
            term.focus();
        };
        const onMessage = event => {
            if (frame && event.source === frame.contentWindow && event.data === "tash-exit") exit();
        };
        addEventListener("message", onMessage);
        box.addEventListener("close", () => removeEventListener("message", onMessage));

        const commands = {
            help: () => say("ls  dir  cd  pwd  mkdir  touch  cat  rm  echo  whoami  date\nclear  exit  tash  tash --demo  tash --version"),
            ls: list,
            dir: list,
            pwd: () => say(cwd),
            cd: name => {
                const p = path(name || "/home/guest");
                if (isDir(p)) cwd = p; else say("no such folder");
            },
            mkdir: name => make(name, null),
            touch: name => make(name, ""),
            cat: name => {
                const p = path(name || "");
                say(has(p) && !isDir(p) ? files[p] : "no such file");
            },
            neofetch: () => say(neofetch()),
            coffee: () => say(coffee),
            grant: () => say("grant: permission denied (are you root?)"),
            website: () => say("website: permission denied (try sudo)"),
            sudo: (name, ...args) => {
                if (name === "website" && /newyear/.test(args.join(" "))) {
                    const flag = args.join(" ");
                    const midnight = new Date(2027, 0, 1).getTime();
                    if (flag === "--remove-newyear-countdown") {
                        write("tash-nonewyear", "1");
                        write("tash-mods", JSON.stringify([...new Set([...(window.tashMods || []), "nonewyear"])]));
                        say("countdown removed. New Year Disabled modifier unlocked, reloading...");
                    } else if (flag === "--happy-newyear-2027") {
                        if (Date.now() < midnight - 12 * 3600000 || Date.now() >= midnight + 7 * 86400000)
                            return say("the 2027 celebration is closed.");
                        write("tash-ny2027", "1");
                        write("tash-look", "2027");
                        say("HAPPY NEW YEAR! 2027 theme and Fireworks modifier unlocked, reloading...");
                    } else return say("website: unknown option");
                    return setTimeout(() => location.reload(), 1500);
                }
                if (name === "website" && args.join(" ") === "--no-lore") {
                    write("tash-nolore", "1");
                    write("tash-mods", JSON.stringify([...new Set([...(window.tashMods || []), "nolore"])]));
                    say("lore disabled. No Lore modifier unlocked, reloading...");
                    return setTimeout(() => location.reload(), 1500);
                }
                if (name === "website") {
                    if (args.join(" ") !== "--no-ascii") return say("usage: sudo website --no-ascii");
                    try {
                        localStorage.setItem("tash-noascii", "1");
                        localStorage.setItem("tash-mod", "noascii");
                    } catch {}
                    say("ascii removed. No ASCII modifier unlocked, reloading...");
                    return setTimeout(() => location.reload(), 1500);
                }
                if (story && Object.hasOwn(story, name || "")) return story[name](...args);
                if (name === "free" && commands.release) return commands.release(...args);
                if (name === "grant") {
                    if (args.join(" ") === "guest@tash --full-admin-access") {
                        secret = "";
                        return term.write("password: ");
                    }
                    if (args.join(" ") !== "guest@tash --admin-access")
                        return say("usage: sudo grant guest@tash --admin-access");
                    try { localStorage.setItem("tash-admin", "1"); } catch {}
                    say("admin access granted. mode menu unlocked, reloading...");
                    return setTimeout(() => location.reload(), 1500);
                }
                return Object.hasOwn(commands, name || "")
                    ? commands[name](...args) : say("you're already pretending");
            },
            rm: (name, target) => {
                if (/^-(rf|fr)$/.test(name) && /^\/\*?$/.test(target)) {
                    box.close();
                    return old && read("tash-fulladmin") === "1" ? collapse() : wipe();
                }
                const p = path(name || "");
                if (!has(p) || isDir(p)) say("no such file (folders stay)");
                else delete files[p];
            },
            echo: (...words) => say(words.join(" ")),
            whoami: () => say("guest (nice try, no real sudo here)"),
            date: () => say(new Date().toString()),
            clear: () => term.write("\x1b[2J\x1b[H"),
            exit: () => box.close(),
            tash: flag => {
                if (flag === "--version") return versions();
                if (flag !== "--demo") return say(logo);
                screen.firstElementChild.style.display = "none";
                frame = document.createElement("iframe");
                frame.src = base + "demo.html";
                frame.title = "Tash demo, press q to quit";
                frame.style.cssText = "width:100%;height:100%;border:0";
                screen.append(frame);
                frame.onload = () => frame.focus();
            }
        };

        // No memes on the old page, just the terminal
        if (old) ["neofetch", "coffee", "tash"].forEach(name => delete commands[name]);

        if (root2) commands.whoami = () => say("sudo");

        // Final boss, part 2: hop onto the "owner's phone" (all pretend)
        if (!noLore && !old && read("tash-stage") === "otp") {
            commands["ssh-copy-id"] = (...args) => {
                if (args.join(" ") !== "-i ~/.ssh/id_ed25519.pub guest@192.168.1.102") return say("ssh-copy-id: no route to host");
                write("tash-keycopied", "1");
                say("Number of key(s) added: 1");
            };
            commands.ssh = (...args) => {
                if (args.join(" ") !== "-p 22 owner@192.168.1.103" || read("tash-keycopied") !== "1")
                    return say("Permission denied (publickey).");
                const secret = read("tash-secret") || "";
                box.dataset.remote = "1";
                Object.keys(files).forEach(key => delete files[key]);
                Object.assign(files, { "/": null, "/home": null, "/home/owner": null, "/home/owner/photos": null,
                    "/home/owner/videos": null, "/home/owner/18+": null, "/home/owner/cat.png": "=^..^=",
                    "/home/owner/secrets": null,
                    "/home/owner/secrets/authenticator.txt": `add this to your authenticator app\nname: Tash Owner\nissuer: Tash\nkey: ${secret}\n(time based, 6 digits)` });
                cwd = "/home/owner";
                const cd = commands.cd;
                commands.cd = name => /18\+/.test(name || "") ? say("we don't talk about that folder.") : cd(name);
                say("Welcome to owner's phone.");
            };
        }

        // ---- The trap: everyone who found the bug before you ----
        let confirming = false;
        if (!noLore && !old && (read("tash-admin") === "1")) {
            commands.history = () => say(history.slice(0, -1).length ? history.slice(0, -1).join("\n")
                : "1  sudo grant guest@tash --admin-access\n2  sudo grant guest@tash --full-admin-access\n3  ssh -p 22 owner@192.168.1.103\n4  exit\n5  exit\n6  exit\n7  why wont it exit");
            commands.mail = () => say("From: kai@tash\nSubject: read this BEFORE you type the password\n\nit is not a bug. bugs dont leave the door open on purpose.");
            commands.man = topic => say(topic === "sudo" ? "SUDO(8)\n\nNAME\n  sudo - dont.\n\nBUGS\n  it is not a bug." : "No manual entry. Try: man sudo");
        }
        if (!noLore && !old && read("tash-owner") === "1") {
            const stayed = read("tash-ending") === "trapped";
            Object.assign(files, {
                "/var": null, "/var/log": null,
                "/var/log/trap.log": "1982-09-19 user ????   gained sudo. session never closed\n2009-03-02 user mira   gained owner..? session never closed\n2011-11-11 user kai    gained owner..? session never closed\nTODAY      user you    gained owner..? session OPEN",
                "/home/kai": null,
                "/home/kai/help.txt": "i thought i won. owner of everything.\nthen the exit button closed the window but not ME.\nif you find a way out, it starts with sudo.",
                "/home/mira": null,
                "/home/mira/help.txt": "the date in help.txt is not random.\nit is the day each of us got stuck.\nsudo can do more than take. it can free.",
                "/home/unknown": null,
                "/home/unknown/help.txt": "i made the server. i could not leave it either.\nfree ALL of us, or none. --all"
            });
            if (stayed) Object.assign(files, { "/home/you": null,
                "/home/you/help.txt": (read("tash-date") || "today") + "\nyou stayed. someone will find this file." });
            const others = () => say("kai      pts/0   since 2011\nmira     pts/1   since 2009\n????     pts/2   since 1982\nyou      pts/3   since just now");
            commands.who = others;
            commands.ping = () => say("64 bytes from kai: let us out\n64 bytes from mira: do not trust the full sudo\n64 bytes from ????: ... --- ...");
            commands.uptime = () => say("up 16,000+ days, 3 users cannot log out");
            commands.date = () => say("Sun 19 Sep 1982. it has been this day for a while.");
            commands.whoami = () => say("owner. (so were they)");
            commands.free = () => say("free: permission denied (try sudo)");
            commands.release = flag => {
                if (flag !== "--all") return say("free: all of us, or none.");
                confirming = true;
                term.write("freeing them costs your owner access. continue? [y/n] ");
            };
        }
        // Answer to the question above
        const choose = async answer => {
            confirming = false;
            const wait = () => new Promise(resolve => setTimeout(resolve, 900));
            const yes = answer === "y";
            say(answer);
            for (const line of yes
                ? ["closing pts/2 (1982)...", "????: thank you.", "closing pts/1 (2009)...", "mira: tell no one the password.", "closing pts/0 (2011)...", "kai: see u outside fr.", "revoking your owner access...", "", "ENDING 1/2: THE WAY OUT"]
                : ["kai: oh.", "mira: oh no.", "????: welcome home.", "writing /home/you/help.txt...", "", "ENDING 2/2: ONE MORE IN THE SERVER"]) {
                say(line);
                await wait();
            }
            write("tash-ending", yes ? "freed" : "trapped");
            if (yes) {
                try { localStorage.removeItem("tash-owner"); } catch {}
                write("tash-mode", "fun");
            }
            await wait();
            location.reload();
        };

        const replace = text => {
            term.write("\b \b".repeat(line.length) + text);
            line = text;
        };
        let playing = false; // an easter egg is animating
        let pending = null; // a story choice waiting for a number
        const story = !old && window.tashStory?.({ commands, files, say, term,
            scene: async run => {
                playing = true;
                try { await run(); } finally {
                    playing = false;
                    pending = null;
                    if (box.open) prompt();
                }
            },
            choose: options => new Promise(resolve => {
                say(options.map((text, i) => `  [${i + 1}] ${text}`).join("\n"));
                pending = { count: options.length, resolve };
            }) });
        term.onData(data => {
            if (pending) {
                const pick = Number(data) - 1;
                if (pick >= 0 && pick < pending.count) {
                    const { resolve } = pending;
                    pending = null;
                    resolve(pick);
                }
                return;
            }
            if (playing) return;
            if (confirming) {
                if (/^[yn]$/i.test(data)) choose(data.toLowerCase());
                return;
            }
            if (secret !== null) {
                if (data === "\x7f") {
                    if (secret) { secret = secret.slice(0, -1); term.write("\b \b"); }
                } else if (data === "\r") {
                    const right = secret === (read("tash-date") || "none").replace(/ /g, "");
                    secret = null;
                    term.write("\r\n");
                    if (!right) { say("sorry, try again."); return prompt(); }
                    write("tash-admin", "1");
                    write("tash-fulladmin", "1");
                    write("tash-mode", "fulladmin");
                    say("full admin access granted...?");
                    setTimeout(() => location.reload(), 1800);
                } else if (/^[\x20-\x7e]+$/.test(data)) {
                    secret += data;
                    term.write("*".repeat(data.length));
                }
                return;
            }
            if (data === "\r") {
                term.write("\r\n");
                const [name, ...args] = line.trim().split(/\s+/);
                if (line.trim()) history.push(line);
                at = history.length;
                line = "";
                const full = [name, ...args].join(" ");
                if (window.tashEggs && Object.hasOwn(window.tashEggs, full)) {
                    playing = true;
                    Promise.resolve(window.tashEggs[full](term)).then(text => {
                        say(text);
                        playing = false;
                        prompt();
                    });
                    return;
                }
                if (window.tashBro) say(["bro…", "be so fr rn x_x", "nah T_T", "-_-"][Math.random() * 4 | 0]);
                if (Object.hasOwn(commands, name)) commands[name](...args);
                else if (name) say(`${name}: command not found`);
                if (!frame && box.open && secret === null && !confirming && !playing) prompt();
            } else if (data === "\x7f") {
                if (line) replace(line.slice(0, -1));
            } else if (data === "\x1b[A" || data === "\x1b[B") {
                at = Math.max(0, Math.min(history.length, at + (data === "\x1b[A" ? -1 : 1)));
                replace(history[at] || "");
            } else if (/^[\x20-\x7e]+$/.test(data)) {
                line += data;
                term.write(data);
            }
        });
        screen.onclick = () => term.focus();
        say("Type help. In the demo, press q to come back.");
        if (!old && late()) say(sleepy());
        prompt();
        if (!saved) term.focus();
    }

    // Konami on phones: swipe the same directions, then tap twice for B and A
    let touch = null, swipes = [];
    const code = "UUDDLRLRTT";
    canSummon && !old && document.addEventListener("touchstart", e => {
        touch = [e.touches[0].clientX, e.touches[0].clientY];
    }, { passive: true });
    canSummon && document.addEventListener("touchend", e => {
        if (!touch || busy()) return;
        const x = e.changedTouches[0].clientX - touch[0], y = e.changedTouches[0].clientY - touch[1];
        const move = Math.max(Math.abs(x), Math.abs(y)) < 30 ? "T"
            : Math.abs(x) > Math.abs(y) ? (x > 0 ? "R" : "L") : (y > 0 ? "D" : "U");
        swipes = [...swipes, move].slice(-code.length);
        if (swipes.join("") === code) {
            swipes = [];
            document.activeElement?.blur();
            picker();
        }
    });
    if (canSummon) document.body.style.touchAction = "none";

    // Themes of the real Tash, in the order its "t" key cycles through them
    const tashThemes = ["aurora", "nord", "gruvbox", "dracula", "solarized", "mono"];
    const setTashTheme = name => {
        try { localStorage.setItem("tash-demo-theme", tashThemes.indexOf(name)); } catch {}
        dispatchEvent(new Event("tash-theme"));
    };

    function picker() {
        const out = open("KONAMI UNLOCKED", "Site theme, or the theme of the Tash demo:",
        [...Object.keys(themes).map(n => [n.toUpperCase(), () => apply(n)]),
         ["DEFAULT", () => apply(null)],
         ...tashThemes.map(n => ["TASH DEMO: " + n, () => setTashTheme(n)])]);
        out.closest("dialog").dataset.restore = '{"kind":"picker"}';
    }

    const konami = "arrowup,arrowup,arrowdown,arrowdown,arrowleft,arrowright,arrowleft,arrowright,b,a";
    let typed = "", recent = [];

    function char(c) {
        typed = (typed + c.toLowerCase()).slice(-12);
        const hit = word => typed.endsWith(word);
        let found = true;
        if (hit("sudo")) shell();
        else if (old) return false; // only the terminal exists here
        else if (hit("--version")) versions();
        else if (hit("tash")) open("TASH", logo);
        else if (hit("uwu")) {
            try {
                localStorage.setItem("tash-uwu", "1"); // stays unlocked
                // Typing uwu again goes back to the default theme
                localStorage.setItem("tash-look", window.tashLook === "furry" ? "default" : "furry");
            } catch {}
            location.reload();
        }
        else if (hit("neofetch")) open("neofetch", neofetch());
        else if (hit("coffee")) open("coffee", coffee);
        else found = false;
        if (found) typed = "";
        return found;
    }

    const busy = () => document.querySelector("dialog[open]:not(.min)");

    document.addEventListener("keydown", event => {
        if (!canSummon || busy() || event.ctrlKey || event.metaKey ||
            event.target.matches("input, textarea, select")) return;
        recent = [...recent, event.key.toLowerCase()].slice(-10);
        if (!old && recent.join() === konami) {
            recent = [];
            typed = "";
            event.preventDefault();
            picker();
        } else if (event.key.length === 1) {
            // Stop the last letter landing in the window that opens
            if (char(event.key)) event.preventDefault();
        }
    });

    // Phones type into a hidden box (capture: read it before the page clears it)
    document.addEventListener("input", event => {
        if (!canSummon || busy() || !["code", "secret-code"].includes(event.target.id)) return;
        [...event.target.value].forEach(char);
        if (event.target.id === "secret-code") event.target.value = "";
    }, true);

    // How to rebuild each window on the next page
    const last = () => [...document.querySelectorAll("dialog.secret")].pop();
    Object.assign(window.tashRestore || {}, {
        text: data => (open(data.title, data.text), last()),
        versions: () => (versions(), last()),
        picker: () => (picker(), last()),
        snake: () => (snake(), last()),
        shell: (data, state) => (shell(state), last())
    });

    const footer = document.querySelector("footer .footer-inner > div");
    if (footer && canSummon) {
        const input = document.createElement("input");
        input.id = "secret-code";
        input.setAttribute("aria-label", "Secret code");
        input.autocapitalize = "off";
        input.autocomplete = "off";
        document.body.append(input);
        footer.onclick = () => input.focus({ preventScroll: true });
    }
})();

// Signs that someone is still in there
(() => {
    const get = key => { try { return localStorage.getItem("tash-" + key); } catch { return null; } };
    if ((window.tashMods || []).includes("nolore")) return;
    console.log("%cif you are reading this in the console, you are looking the right way. some of us only got out of the window.", "color:#39ff6a;font:13px monospace");
    if (get("owner") !== "1") return;
    const title = document.title;
    document.addEventListener("visibilitychange", () => {
        document.title = document.hidden ? "dont leave us" : title;
    });
    // One line from the inside, after a quiet minute
    setTimeout(() => {
        const note = document.createElement("button");
        note.type = "button";
        note.textContent = "kai: you have who, right? check /var/log  [X]";
        note.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:45;padding:10px 14px;background:#000;color:#39ff6a;border:2px solid #0f8a32;font:13px monospace;cursor:pointer";
        note.onclick = () => note.remove();
        document.body.append(note);
    }, 60000);
})();

// Extra easter eggs. Summoned on the 404 page only, nothing flashes
(() => {
    if (window.tashMode === "pro" || document.body.dataset.page === "retro") return;
    const pick = list => list[Math.random() * list.length | 0];
    const fortunes = ["It works on my machine.", "The bug is in the file you didn’t check.",
        "Commit now, regret later.", "Your next git push will need a pull first.",
        "99 bugs in the code. Fix one. 127 bugs in the code."];
    const disappointed = ["bro…", "bro really typed that @}-", "be so fr rn x_x", "nah T_T", "-_-"];

    function panel(title, text) {
        const box = document.createElement("dialog");
        box.className = "secret";
        box.innerHTML = '<header><span></span><button type="button" aria-label="Close">X</button></header><pre style="white-space:pre-wrap"></pre>';
        box.querySelector("span").textContent = title;
        box.querySelector("pre").textContent = text;
        box.querySelector("button").onclick = () => box.remove();
        document.body.append(box);
        box.showModal();
    }

    const fortune = () => "* " + pick(fortunes);
    const blame = () => "^deadbeef (you, the visitor, just now) 404: page not found\n\nBlame: 100% you T_T";
    const ratio = () => `@tash_404 · now
"this page definitely exists"
likes 3     reposts 0     replies 1

  @visitor · now
  "no it doesn't x_x"
  likes 48.2K   reposts 9,001

RATIO + L + page not found`;
    const bro = () => {
        window.tashBro = !window.tashBro;
        return window.tashBro ? "bro mode ON @}- I’ll be judging you" : "bro mode off. we good v";
    };

    function gravity() {
        let stack = 0;
        document.querySelectorAll("dialog[open]:not(.min):not(.max), main > .term, main > a, main > h1").forEach(el => {
            const box = el.getBoundingClientRect();
            const [, old = 0] = (el.style.translate || "").split(" ").map(parseFloat);
            el.style.transition = "translate .7s cubic-bezier(.5,0,.8,1)";
            el.style.translate = `0 ${old + innerHeight - box.bottom - (stack++ % 5) * 34}px`;
            setTimeout(() => { el.style.transition = ""; }, 750);
        });
        return "gravity ON (v) (drag the windows back up, reload to reset)";
    }

    function sus() {
        const target = pick([...document.querySelectorAll("main > a")]);
        let escapes = 0;
        const run = event => {
            if (escapes >= 10) return;
            event.preventDefault();
            escapes++;
            const box = target.getBoundingClientRect();
            const [x = 0, y = 0] = (target.style.translate || "").split(" ").map(parseFloat);
            const nx = 10 + Math.random() * Math.max(0, innerWidth - box.width - 20);
            const ny = 10 + Math.random() * Math.max(0, innerHeight - box.height - 20);
            target.style.transition = "translate .25s";
            target.style.translate = `${x + nx - box.left}px ${y + ny - box.top}px`;
        };
        target.addEventListener("pointerenter", run);
        target.addEventListener("pointerdown", run);
        target.addEventListener("click", e => { if (escapes < 10) e.preventDefault(); });
        return "one of these buttons is kinda sus >:)";
    }

    function grass() {
        const field = document.createElement("button");
        field.type = "button";
        field.style.cssText = "position:fixed;inset:0;z-index:200;border:0;cursor:pointer;overflow:hidden;font:18px/1.2 monospace;color:#14532d;white-space:pre;background:linear-gradient(#bae6fd 55%,#86efac 55%);display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:12vh 0 0";
        const top = document.createElement("span");
        top.textContent = "\\|/ go outside fr \\|/\n(tap to come back)";
        const lawn = document.createElement("span");
        lawn.textContent = Array.from({ length: 12 }, () =>
            Array.from({ length: 200 }, () => pick([" ", "\"", "\"", "ψ", "v", "'", " "])).join("")).join("\n");
        field.append(top, lawn);
        field.onclick = () => field.remove();
        document.body.append(field);
        return "touching grass…";
    }

    // Only exists in the sudo shell
    function sl(term) {
        const train = ["      ====        ________ ", "  _D _|  |_______/        \\", "   |(_)---  |   H\\________/", "   /     |  |   H  |  |    ", "  |______|__|___H__|__|____", "   (O)=(O)=(O)     (O)(O)  "];
        return new Promise(resolve => {
            let x = term.cols;
            const timer = setInterval(() => {
                x -= 2;
                term.write("\x1b[2J\x1b[H\r\n" + train.map(row =>
                    (" ".repeat(Math.max(0, x)) + row.slice(Math.max(0, -x))).slice(0, term.cols)).join("\r\n"));
                if (x < -train[0].length) {
                    clearInterval(timer);
                    term.write("\x1b[2J\x1b[H");
                    resolve("choo choo. you meant ls >>");
                }
            }, 60);
        });
    }

    window.tashEggs = { sus, gravity, ratio, bro, fortune, sl, "git blame": blame, "touch grass": grass };

    // Find all 9 (the 8 words plus falling asleep) to unlock the Meme theme
    const found = name => {
        try {
            const list = new Set(JSON.parse(localStorage.getItem("tash-eggs-found") || "[]"));
            list.add(name);
            localStorage.setItem("tash-eggs-found", JSON.stringify([...list]));
            if (list.size >= 9 && localStorage.getItem("tash-memes") !== "1") {
                localStorage.setItem("tash-memes", "1");
                setTimeout(() => alert("9/9 found. Meme theme and Meme words unlocked! Reload to use them."), 800);
            }
        } catch {}
    };
    Object.entries(window.tashEggs).forEach(([name, run]) => {
        window.tashEggs[name] = (...args) => { found(name); return run(...args); };
    });

    // The shell can follow you to the main page, but typing only works on the 404 page
    if (document.getElementById("hero-download")) return;

    // Typing on the page itself
    let typed = "";
    const type = c => {
        typed = (typed + c.toLowerCase()).slice(-12);
        const word = Object.keys(window.tashEggs).find(w => w !== "sl" && typed.endsWith(w));
        if (!word) return;
        typed = "";
        const text = window.tashEggs[word]();
        if (word !== "touch grass") panel(word, text);
    };
    const busy = () => document.querySelector("dialog[open]:not(.min)");
    document.addEventListener("keydown", e => {
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !busy() && !e.target.matches("input, textarea")) type(e.key);
    });
    document.addEventListener("input", e => {
        if (e.target.id === "code" && !busy()) [...e.target.value].forEach(type);
    }, true);

    // Falls asleep after 60 quiet seconds
    let timer, zs;
    const wake = () => {
        zs?.remove();
        zs = null;
        clearTimeout(timer);
        timer = setTimeout(() => {
            zs = document.createElement("div");
            zs.textContent = "z Z z -_-";
            zs.style.cssText = "position:fixed;top:12vh;right:12vw;z-index:40;font:700 34px monospace;color:#a78bfa;pointer-events:none";
            document.body.append(zs);
            found("sleep");
            zs.animate([{ translate: "0 0" }, { translate: "0 -18px" }], { duration: 2000, direction: "alternate", iterations: Infinity });
        }, 60000);
    };
    ["keydown", "pointermove", "pointerdown", "scroll"].forEach(n => addEventListener(n, wake, { passive: true }));
    wake();
})();
