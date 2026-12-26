// Visitor world map window and the opt-in card
(() => {
    const CDN = "https://cdn.jsdelivr.net/npm/";
    const style = document.createElement("style");
    style.textContent = `
    .mapwin { width: min(820px, 94vw); padding: 0; background: #09090d; color: #eeeef5; border: 2px solid #8b5cf6; font: 13px monospace; }
    .mapwin header, .invite header { display: flex; justify-content: space-between; gap: 8px; padding: 8px 12px; background: #8b5cf6; color: #fff; font-weight: 700; }
    .mapwin button, .invite button { font: inherit; cursor: pointer; }
    .mapwin header button { background: none; color: #fff; border: 2px solid #fff; padding: 0 10px; }
    .map-area { position: relative; margin: 12px; }
    dialog.mapwin .map-area canvas { display: block; width: 100% !important; aspect-ratio: 2; image-rendering: pixelated; }
    .map-pin { position: absolute; width: 11px; height: 11px; padding: 0; transform: translate(-50%, -50%); background: #7ee0ae; border: 2px solid #000; }
    .map-pin:hover, .map-pin:focus-visible { background: #fff; }
    .map-info { padding: 0 12px 12px; min-height: 2.5em; }
    .map-info button, .invite .actions button { padding: 6px 12px; margin: 8px 8px 0 0; background: #18181f; color: #fff; border: 2px solid #8b5cf6; }
    .invite { position: fixed; right: 16px; bottom: 16px; z-index: 40; width: min(330px, calc(100vw - 32px)); background: #09090d; color: #eeeef5; border: 2px solid #8b5cf6; box-shadow: 6px 6px 0 #2a2140; font: 13px/1.6 monospace; }
    .invite div { padding: 12px; }
    .invite input { width: 100%; margin-top: 8px; padding: 6px; font: inherit; font-size: 16px; background: #18181f; color: #fff; border: 2px solid #30303c; }`;
    document.head.append(style);

    const remember = value => { try { localStorage.setItem("tash-map", value); } catch {} };
    const remembered = () => { try { return localStorage.getItem("tash-map"); } catch { return null; } };

    async function api(method, body) {
        const response = await fetch("/api/pins", { method, body: body && JSON.stringify(body) });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "The map is unavailable right now.");
        return data;
    }

    const script = src => new Promise((resolve, reject) => {
        const tag = document.createElement("script");
        tag.src = src;
        tag.onload = resolve;
        tag.onerror = reject;
        document.head.append(tag);
    });

    // Draws the land small, then scales it up so it looks blocky
    async function drawLand(canvas) {
        if (!window.topojson) await script(CDN + "topojson-client@3.1.0/dist/topojson-client.min.js");
        const world = await (await fetch(CDN + "world-atlas@2.0.2/land-110m.json")).json();
        const land = window.topojson.feature(world, world.objects.land);
        const ctx = canvas.getContext("2d");
        const shapes = land.features.flatMap(f => f.geometry.type === "Polygon"
            ? [f.geometry.coordinates] : f.geometry.coordinates);
        ctx.fillStyle = "#4a3587";
        shapes.forEach(rings => {
            ctx.beginPath();
            rings.forEach(ring => ring.forEach(([lon, lat], i) =>
                ctx[i ? "lineTo" : "moveTo"]((lon + 180) * canvas.width / 360, (90 - lat) * canvas.height / 180)));
            ctx.fill("evenodd");
        });
    }

    async function openMap() {
        document.querySelector(".mapwin")?.remove();
        const box = document.createElement("dialog");
        box.className = "mapwin";
        box.dataset.restore = '{"kind":"map"}';
        box.innerHTML = '<header><span>TASH — visitor map</span><button type="button" aria-label="Close">X</button></header><div class="map-area"><canvas width="240" height="120"></canvas></div><div class="map-info" aria-live="polite">Loading...</div>';
        box.querySelector("header button").onclick = () => box.close();
        box.addEventListener("close", () => box.remove());
        document.body.append(box);
        box.showModal();

        const area = box.querySelector(".map-area"), info = box.querySelector(".map-info");
        const action = (label, run) => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = label;
            button.onclick = run;
            info.append(document.createElement("br"), button);
        };
        try {
            await drawLand(area.querySelector("canvas"));
            const pins = await api("GET");
            pins.forEach(pin => {
                const dot = document.createElement("button");
                dot.type = "button";
                dot.className = "map-pin";
                dot.style.left = (pin.lon + 180) / 3.6 + "%";
                dot.style.top = (90 - pin.lat) / 1.8 + "%";
                dot.setAttribute("aria-label", pin.name);
                dot.onclick = () => {
                    info.textContent = `${pin.name} · ${pin.country} · joined ${pin.date}`;
                };
                area.append(dot);
            });
            info.textContent = `${pins.length} on the map. Click a pin.`;
            action("Add / update my pin", () => { box.close(); invite(); });
            action("Remove my pin", async () => {
                try { await api("DELETE"); remember("no"); info.textContent = "Removed. It can take a minute to disappear."; }
                catch (error) { info.textContent = error.message; }
            });
        } catch (error) {
            info.textContent = error.message || "The map couldn't load.";
        }
    }

    function invite() {
        document.querySelector(".invite")?.remove();
        const card = document.createElement("section");
        card.className = "invite";
        card.style.padding = "0";
        card.innerHTML = `<header><span>PING! New node found</span></header><div>
            Want to appear on the visitor map? Everyone can see your name and a rough area (about 100 km).
            <input maxlength="20" placeholder="Name (optional)" aria-label="Name (optional)">
            <span class="actions"><button type="button">Put me on the map</button><button type="button">No thanks</button></span>
            <p></p></div>`;
        const [yes, no] = card.querySelectorAll("button");
        const note = card.querySelector("p");
        no.onclick = () => { remember("no"); card.remove(); };
        yes.onclick = async () => {
            yes.disabled = true;
            try {
                await api("POST", { name: card.querySelector("input").value });
                remember("yes");
                card.remove();
                openMap();
            } catch (error) {
                note.textContent = error.message;
                yes.disabled = false;
            }
        };
        document.body.append(card);
    }

    const link = document.createElement("a");
    link.href = "#map";
    link.textContent = "Map";
    link.onclick = event => { event.preventDefault(); openMap(); };
    document.querySelector(".nav-links")?.append(link);
    if (window.tashRestore) window.tashRestore.map = () => (openMap(), document.querySelector(".mapwin"));

    // Ask new visitors once, and only if the map is actually working
    if (!remembered()) api("GET").then(invite).catch(() => {});
})();
