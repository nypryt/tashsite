(() => {
    // Terminal preview with made-up sample data
    const hero = document.querySelector(".hero .container");
    const text = document.createElement("div");
    text.append(...hero.children);

    const term = document.createElement("div");
    term.className = "term";
    term.innerHTML = '<div class="term-tabs"></div><pre></pre><small>Preview with sample data</small>';
    hero.append(text, term);

    const bar = n => "█".repeat(Math.round(n / 5)) + "░".repeat(20 - Math.round(n / 5));
    let cpu = 24, mem = 61;

    const views = {
        Deck: () => `aurora-node · up 3d 7h\n\nCPU  ${bar(cpu)} ${cpu}%\nMEM  ${bar(mem)} ${mem}%\nDISK ${bar(45)} 45%\n\n● Tailscale  6/9 online\n● Docker     7/8 running\n● Tashnet    5 peers`,
        Docker: () => `CONTAINER          STATE     PORT\n● jellyfin         running   8096\n● tash-pi-hole     running   8089\n● uptime-kuma      running   3001\n○ tash-minecraft   exited    25565\n\ns start/stop   R restart   l logs`,
        Network: () => `DEVICE     OS        STATE\n● atlas    macOS     online\n● kite     Linux     online\n● ember    Linux     online\n○ pixel    Android   offline\n\np ping   s message   f send file`
    };
    let current = "Deck";
    const screen = term.querySelector("pre");
    const tabs = term.querySelector(".term-tabs");
    const draw = () => {
        screen.textContent = views[current]();
        [...tabs.children].forEach(b => b.setAttribute("aria-pressed", b.textContent === current));
    };

    Object.keys(views).forEach(name => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = name;
        button.onclick = () => { current = name; draw(); };
        tabs.append(button);
    });
    draw();

    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const drift = (v, lo, hi) => Math.min(hi, Math.max(lo, v + Math.round(Math.random() * 12 - 6)));
        setInterval(() => { cpu = drift(cpu, 8, 80); mem = drift(mem, 50, 72); draw(); }, 1200);
    }

    // Scrolling feature strip
    const ticker = document.createElement("div");
    ticker.className = "ticker";
    ticker.setAttribute("aria-hidden", "true");
    const words = "DOCKER ■ TAILSCALE ■ TASHNET ■ NAS ■ PLUGINS ■ WORLD MAP ■ 30 APPS ■ WINDOWS ■ LINUX ■ MACOS ■ FREEBSD ■ ".repeat(2);
    ticker.innerHTML = `<div>${words}${words}</div>`;
    document.querySelector(".hero").after(ticker);
})();
