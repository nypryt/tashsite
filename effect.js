(() => {
    const CDN = "https://cdn.jsdelivr.net/npm/@xterm/";
    const load = src => new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
    });

    // Scrolling feature strip
    const ticker = document.createElement("div");
    ticker.className = "ticker";
    ticker.setAttribute("aria-hidden", "true");
    const words = "DOCKER ■ TAILSCALE ■ TASHNET ■ NAS ■ PLUGINS ■ WORLD MAP ■ 30 APPS ■ WINDOWS ■ LINUX ■ MACOS ■ FREEBSD ■ ".repeat(2);
    ticker.innerHTML = `<div>${words}${words}</div>`;
    document.querySelector(".hero").after(ticker);

    // Terminal window beside the headline
    const hero = document.querySelector(".hero .container");
    const text = document.createElement("div");
    text.append(...hero.children);
    const win = document.createElement("div");
    win.className = "term";
    win.innerHTML = `
        <div class="term-bar"><span>TASH — web demo (sample data)</span>
            <button type="button" aria-label="Enlarge terminal">□</button></div>
        <div class="term-screen"></div>
        <div class="term-keys"></div>`;
    hero.append(text, win);
    const screen = win.querySelector(".term-screen");

    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = CDN + "xterm@5.5.0/css/xterm.css";
    document.head.append(css);

    load(CDN + "xterm@5.5.0/lib/xterm.js")
        .then(() => load(CDN + "addon-fit@0.10.0/lib/addon-fit.js"))
        .then(start)
        .catch(() => { screen.textContent = "The terminal demo couldn’t load."; });

    function start() {
        const term = new Terminal({
            cursorBlink: true, fontSize: 13,
            fontFamily: '"JetBrains Mono", monospace',
            theme: { background: "#09090d", foreground: "#eeeef5", cursor: "#a78bfa", magenta: "#a78bfa", green: "#7ee0ae" }
        });
        const fit = new FitAddon.FitAddon();
        term.loadAddon(fit);
        term.open(screen);
        fit.fit();
        new ResizeObserver(() => fit.fit()).observe(screen);

        const P = s => `\x1b[35m${s}\x1b[0m`, G = s => `\x1b[32m${s}\x1b[0m`;
        const prompt = () => term.write(P("tash-demo") + " $ ");
        const say = lines => term.write(lines.join("\r\n") + "\r\n");
        let line = "", history = [], at = 0, timer = null, page = 1;

        const bar = n => "█".repeat(Math.round(n / 10)) + "░".repeat(10 - Math.round(n / 10));
        const rand = (lo, hi) => Math.floor(lo + Math.random() * (hi - lo));
        const pages = {
            1: () => ["DECK", "", `CPU  ${G(bar(rand(15, 60)))}`, `MEM  ${G(bar(61))} 61%`, `DISK ${G(bar(45))} 45%`, "", "Docker 3/4 · Tailscale 3/4"],
            2: () => ["DOCKER", "", `${G("●")} jellyfin     running`, `${G("●")} pi-hole      running`, `${G("●")} uptime-kuma  running`, "○ minecraft    exited"],
            3: () => ["NETWORK", "", `${G("●")} atlas   macOS`, `${G("●")} kite    Linux`, `${G("●")} ember   Linux`, "○ pixel   offline"]
        };
        const draw = () => term.write("\x1b[2J\x1b[H" + [P("TASH") + "  [1]Deck [2]Docker [3]Net", "", ...pages[page](), "", "Press 1-3, or q to quit"].join("\r\n"));
        const dashboard = () => {
            page = 1;
            term.write("\x1b[?25l");
            draw();
            timer = setInterval(draw, 1000);
        };
        const quit = () => {
            clearInterval(timer);
            timer = null;
            term.write("\x1b[2J\x1b[H\x1b[?25h");
            prompt();
        };

        const commands = {
            "help": () => say(["Try these:", ...Object.keys(commands).map(c => "  " + P(c))]),
            "tash --demo": dashboard,
            "tash doctor": () => say([G("✓") + " Terminal", G("✓") + " Docker", G("✓") + " Tailscale"]),
            "tash catalog list": () => say(["jellyfin  pi-hole  gitea", "immich    grafana  ollama", "…30 apps in the real catalog"]),
            "tash net status": () => say(pages[3]().slice(2)),
            "tash nas ls": () => say(["photos/", "backups/", "report.pdf"]),
            "download": () => { say(["Opening downloads…"]); document.getElementById("downloads").scrollIntoView(); },
            "wiki": () => { say(["Opening the wiki…"]); document.getElementById("wiki").scrollIntoView(); },
            "clear": () => term.write("\x1b[2J\x1b[H")
        };

        const run = input => {
            const command = input.trim();
            if (command) { history.push(command); }
            at = history.length;
            if (Object.hasOwn(commands, command)) commands[command]();
            else if (command) say([`${command}: not found. Type help`]);
            if (!timer) prompt();
        };
        const replace = next => {
            term.write("\b \b".repeat(line.length) + next);
            line = next;
        };
        const type = data => {
            if (timer) {
                if (data === "q" || data === "\x03") quit();
                else if (pages[data]) { page = data; draw(); }
            } else if (data === "\r") {
                term.write("\r\n");
                const input = line;
                line = "";
                run(input);
            } else if (data === "\x7f") {
                if (line) replace(line.slice(0, -1));
            } else if (data === "\x1b[A" || data === "\x1b[B") {
                at = Math.max(0, Math.min(history.length, at + (data === "\x1b[A" ? -1 : 1)));
                replace(history[at] || "");
            } else if (data === "\t") {
                const match = Object.keys(commands).find(c => c.startsWith(line));
                if (match) replace(match);
            } else if (/^[\x20-\x7e]+$/.test(data)) {
                line += data;
                term.write(data);
            }
        };
        term.onData(type);

        // Tap buttons, handy on phones
        ["help", "tash --demo", "tash doctor", "q"].forEach(label => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = label;
            button.onclick = () => {
                if (label === "q") { if (timer) quit(); return; }
                if (timer) quit();
                replace(label);
                type("\r");
            };
            win.querySelector(".term-keys").append(button);
        });

        const enlarge = win.querySelector(".term-bar button");
        enlarge.onclick = () => win.classList.toggle("big");

        say(["Welcome to " + P("Tash") + ".", "Type " + G("help") + " or " + G("tash --demo") + ".", ""]);
        prompt();
    }
})();
