(() => {
    const CDN = "https://cdn.jsdelivr.net/npm/@xterm/";
    const load = src => new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
    });

    // Terminal window beside the headline
    const hero = document.querySelector(".hero .container");
    const text = document.createElement("div");
    text.append(...hero.children);
    const win = document.createElement("div");
    win.className = "term";
    win.innerHTML = `
        <div class="term-bar"><span>TASH demo</span>
            <select aria-label="Demo version">
                <option value="stable">Current Stable Release</option>
                <option value="preview">Preview Release</option>
            </select></div>
        <div class="term-screen"></div>`;
    hero.append(text, win);

    // Switching reloads the page so only one copy of Tash runs
    const preview = new URLSearchParams(location.search).get("demo") === "preview";
    const picker = win.querySelector("select");
    picker.value = preview ? "preview" : "stable";
    picker.onchange = () => {
        location.href = location.pathname + (picker.value === "preview" ? "?demo=preview" : "");
    };
    const screen = win.querySelector(".term-screen");

    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = CDN + "xterm@5.5.0/css/xterm.css";
    document.head.append(css);

    load(CDN + "xterm@5.5.0/lib/xterm.js")
        .then(() => load(CDN + "addon-fit@0.10.0/lib/addon-fit.js"))
        .then(start)
        .catch(() => { screen.textContent = "The terminal demo couldn’t load."; });

    async function start() {
        const term = new Terminal({
            fontSize: 13, scrollback: 0,
            fontFamily: '"JetBrains Mono", monospace',
            theme: { background: "#09090d", foreground: "#eeeef5" }
        });
        const fit = new FitAddon.FitAddon();
        term.loadAddon(fit);
        term.open(screen);
        term.write("Loading Tash…");

        // Tash needs 64 columns, so shrink the text on small screens
        const resize = () => {
            term.options.fontSize =
                Math.max(7, Math.min(13, Math.floor(screen.clientWidth / 41)));
            fit.fit();
        };
        await document.fonts.ready;
        resize();

        // The real Tash UI, compiled to WebAssembly from the main repo
        await load("wasm_exec.js");
        const response = await fetch(preview ? "tash-preview.wasm" : "tash.wasm");
        if (!response.ok) throw new Error(response.status);
        const go = new Go();
        const { instance } = await WebAssembly.instantiate(
            await response.arrayBuffer(), go.importObject);

        window.tashDraw = view => term.write(
            "\x1b[?25l\x1b[H\x1b[2J" + view.replace(/\n/g, "\r\n"));
        go.run(instance);

        term.onData(data => window.tashKey(data));
        term.onResize(({ cols, rows }) => window.tashResize(cols, rows));
        window.tashResize(term.cols, term.rows);
        // Press Tash's own "t" key until it shows the theme from the Konami menu
        let theme = 0;
        const syncTheme = () => {
            let want = 0;
            try { if (window.tashMode !== "pro") want = Number(localStorage.getItem("tash-demo-theme")) || 0; } catch {}
            for (; theme !== want % 6; theme = (theme + 1) % 6) window.tashKey("t");
        };
        addEventListener("tash-theme", syncTheme);
        addEventListener("storage", syncTheme);
        syncTheme();
        new ResizeObserver(resize).observe(screen);

        // Tapping the window opens the keyboard on phones
        screen.addEventListener("click", () => term.focus());
    }
})();
