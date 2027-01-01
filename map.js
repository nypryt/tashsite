// Visitor world map window and the opt-in card
(() => {
    const CDN = "https://cdn.jsdelivr.net/npm/";
    const style = document.createElement("style");
    style.textContent = `
    dialog.mapwin { width: min(820px, 94vw); padding: 0; background: #09090d; color: #eeeef5; border: 2px solid #8b5cf6; font: 13px monospace; }
    .mapwin header, .invite header { display: flex; justify-content: space-between; gap: 8px; padding: 8px 12px; background: #8b5cf6; color: #fff; font-weight: 700; }
    .mapwin button, .invite button { font: inherit; cursor: pointer; }
    .mapwin header button { background: none; color: #fff; border: 2px solid #fff; padding: 0 10px; }
    .map-area { position: relative; margin: 12px; }
    .mapwin svg { display: block; width: 100%; aspect-ratio: 2; background: #071019; touch-action: none; cursor: grab; }
    .mapwin path { fill: #241d40; stroke: #8b7cc8; stroke-width: 0.7; vector-effect: non-scaling-stroke; }
    .mapwin path:hover { fill: #3b2b73; }
    .mapwin .map-pin { fill: #7ee0ae; stroke: #000; stroke-width: 1.5; vector-effect: non-scaling-stroke; cursor: pointer; }
    div.mapwin { border: 2px solid #8b5cf6; background: #09090d; color: #eeeef5; font: 13px monospace; box-shadow: 6px 6px 0 #2a2140; }
    div.mapwin svg { touch-action: pan-y; }
    .map-count { padding: 10px 12px 0; color: #7ee0ae; font-weight: 700; }
    .map-zoom { position: absolute; top: 8px; right: 8px; display: grid; gap: 4px; }
    .map-zoom button { width: 30px; height: 30px; background: #18181f; color: #fff; border: 2px solid #8b5cf6; }
    .mapwin:is(.max, .sized) .map-area { flex: 1 1 0; min-height: 0; }
    .mapwin:is(.max, .sized) svg { height: 100%; aspect-ratio: auto; }
    .map-node { margin: 0 12px 12px; padding: 8px 12px; max-height: 140px; overflow-y: auto; border: 2px solid #7ee0ae; overflow-wrap: anywhere; }
    .map-node[hidden] { display: none; }
    .mapwin text { fill: #000; font-weight: 700; text-anchor: middle; dominant-baseline: central; pointer-events: none; }
    .map-info { padding: 0 12px 12px; min-height: 2.5em; }
    .map-info button, .invite .actions button { padding: 6px 12px; margin: 8px 8px 0 0; background: #18181f; color: #fff; border: 2px solid #8b5cf6; }
    .invite { position: fixed; right: 16px; bottom: 16px; z-index: 40; width: min(330px, calc(100vw - 32px)); background: #09090d; color: #eeeef5; border: 2px solid #8b5cf6; box-shadow: 6px 6px 0 #2a2140; font: 13px/1.6 monospace; }
    .invite div { padding: 12px; }
    .invite input { box-sizing: border-box; width: 100%; margin-top: 8px; padding: 6px; font: inherit; font-size: 16px; background: #18181f; color: #fff; border: 2px solid #30303c; }`;
    document.head.append(style);

    const remember = value => { try { localStorage.setItem("tash-map", value); } catch {} };
    const remembered = () => { try { return localStorage.getItem("tash-map"); } catch { return null; } };

    function visitorId() {
        let id = null;
        try { id = localStorage.getItem("tash-map-id"); } catch {}
        if (!id) {
            id = crypto.randomUUID();
            try { localStorage.setItem("tash-map-id", id); } catch {}
        }
        return id;
    }

    // This browser remembers its own pin
    const pinKey = () => "tash-map-pin" + (showNY ? "-ny" : "");
    const saveMine = pin => { try { localStorage.setItem(pinKey(), JSON.stringify(pin)); } catch {} };
    const mine = () => { try { return JSON.parse(localStorage.getItem(pinKey())); } catch { return null; } };

    let showNY = false; // false: visitor map, true: the 2027 note map
    async function api(method, body) {
        if (method !== "GET") body = { ...body, id: visitorId(), ny: showNY || undefined };
        const response = await fetch("/api/pins" + (showNY && method === "GET" ? "?ny=2027" : ""), { method, body: body && JSON.stringify(body) });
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

    // Vector map in longitude/latitude units, so it stays sharp at any zoom
    const NS = "http://www.w3.org/2000/svg";
    const make = (tag, attributes) => {
        const element = document.createElementNS(NS, tag);
        Object.entries(attributes).forEach(([k, v]) => element.setAttribute(k, v));
        return element;
    };

    // Some outlines (Russia, Fiji) cross the 180° line. Keep them continuous,
    // and draw a second copy so the other half appears on the far side
    function ringPath(ring) {
        let offset = 0;
        const points = ring.map(([lon, lat], i) => {
            const jump = i ? lon - ring[i - 1][0] : 0;
            if (jump > 180) offset -= 360;
            if (jump < -180) offset += 360;
            return [lon + offset, lat];
        });
        // Antarctica circles the pole, so its original outline is already right
        const around = Math.abs(points[points.length - 1][0] - points[0][0]) > 180;
        const line = around ? ring : points;
        const draw = shift => "M" + line.map(([lon, lat]) =>
            `${(lon + 180 + shift).toFixed(2)},${(90 - lat).toFixed(2)}`).join("L") + "Z";
        const lons = line.map(p => p[0]);
        return draw(0) + (Math.max(...lons) > 180 ? draw(-360) : "") +
            (Math.min(...lons) < -180 ? draw(360) : "");
    }

    // Lore: tap Antarctica 30 times in every theme (Default, Furry and Retro)
    const ICY = ["default", "furry", "retro"];
    function antarctica() {
        if (window.tashMode === "pro") return;
        try {
            if (localStorage.getItem("tash-frozen") === "1") return;
            const taps = JSON.parse(localStorage.getItem("tash-ice") || "{}");
            const look = window.tashLook || "default";
            taps[look] = Math.min(30, (taps[look] || 0) + 1);
            localStorage.setItem("tash-ice", JSON.stringify(taps));
            const note = this.closest(".mapwin")?.querySelector(".map-info");
            if (note && taps[look] === 30) note.textContent = "The ice cracked... but other themes are still frozen over.";
            if (ICY.every(name => taps[name] === 30)) {
                localStorage.setItem("tash-frozen", "1");
                localStorage.setItem("tash-look", "frozen");
                location.reload();
            }
        } catch {}
    }

    async function drawWorld(svg) {
        if (!window.topojson) await script(CDN + "topojson-client@3.1.0/dist/topojson-client.min.js");
        const world = await (await fetch(CDN + "world-atlas@2.0.2/countries-50m.json")).json();
        window.topojson.feature(world, world.objects.countries).features.forEach(country => {
            const g = country.geometry;
            if (!g) return;
            const polygons = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
            const d = polygons.flat().map(ringPath).join("");
            const path = make("path", { d, "fill-rule": "evenodd" });
            const title = make("title", {});
            title.textContent = country.properties.name;
            if (country.properties.name === "Antarctica") path.addEventListener("click", antarctica);
            path.append(title);
            svg.append(path);
        });
    }

    // Drag to pan, wheel / pinch / buttons to zoom
    function panZoom(svg, controls) {
        const view = { x: 0, y: 0, w: 360 };
        const point = (cx, cy) => new DOMPoint(cx, cy).matrixTransform(svg.getScreenCTM().inverse());
        function update() {
            view.w = Math.min(360, Math.max(8, view.w));
            view.x = Math.min(360 - view.w, Math.max(0, view.x));
            view.y = Math.min(180 - view.w / 2, Math.max(0, view.y));
            svg.setAttribute("viewBox", `${view.x} ${view.y} ${view.w} ${view.w / 2}`);
            // Keep pins the same size on screen
            const unit = view.w / (svg.clientWidth || 800);
            svg.querySelectorAll("circle").forEach(c => c.setAttribute("r", (c.dataset.count > 1 ? 10 : 6) * unit));
            svg.querySelectorAll("text").forEach(t => t.style.fontSize = 12 * unit + "px");
        }
        function zoom(factor, at) {
            const next = Math.min(360, Math.max(8, view.w * factor)), k = next / view.w;
            const p = at || { x: view.x + view.w / 2, y: view.y + view.w / 4 };
            view.x = p.x - (p.x - view.x) * k;
            view.y = p.y - (p.y - view.y) * k;
            view.w = next;
            update();
        }
        svg.addEventListener("wheel", event => {
            // On the page itself, plain scrolling must still scroll the page
            if (!svg.closest("dialog") && !event.ctrlKey) return;
            event.preventDefault();
            zoom(event.deltaY > 0 ? 1.25 : 0.8, point(event.clientX, event.clientY));
        }, { passive: false });

        const pointers = new Map();
        const spread = () => {
            const [a, b] = [...pointers.values()];
            return { gap: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        };
        svg.addEventListener("pointerdown", e => pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }));
        svg.addEventListener("pointermove", e => {
            const old = pointers.get(e.pointerId);
            if (!old) return;
            if (pointers.size === 1) {
                // A small wobble is still a click on a pin
                if (Math.hypot(e.clientX - old.x, e.clientY - old.y) < 3) return;
                const from = point(old.x, old.y), to = point(e.clientX, e.clientY);
                view.x += from.x - to.x;
                view.y += from.y - to.y;
                pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
                update();
            } else {
                const before = spread();
                pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
                const after = spread();
                if (after.gap) zoom(before.gap / after.gap, point(after.x, after.y));
            }
            if (!svg.hasPointerCapture(e.pointerId)) svg.setPointerCapture(e.pointerId);
        });
        ["pointerup", "pointercancel", "pointerleave"].forEach(type =>
            svg.addEventListener(type, e => pointers.delete(e.pointerId)));

        const [plus, minus, reset] = controls.querySelectorAll("button");
        plus.onclick = () => zoom(0.6);
        minus.onclick = () => zoom(1.6);
        reset.onclick = () => { view.x = view.y = 0; view.w = 360; update(); };
        new ResizeObserver(update).observe(svg);
        return update;
    }

    // With a host the map is part of the page, without one it is a window
    async function openMap(host) {
        (host || document).querySelector(host ? ".mapwin" : "dialog.mapwin")?.remove();
        const box = document.createElement(host ? "div" : "dialog");
        box.className = "mapwin";
        if (!host) box.dataset.restore = '{"kind":"map"}';
        box.innerHTML = '<header><span>TASH — visitor map</span><button type="button" aria-label="Close">X</button></header><div class="map-count"></div><div class="map-area"><svg viewBox="0 0 360 180"></svg><div class="map-zoom"><button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Zoom out">−</button><button type="button" aria-label="Reset view">0</button></div></div><div class="map-node" aria-live="polite" hidden></div><div class="map-info">Loading...</div>';
        if (host) {
            box.querySelector("header").remove();
            host.append(box);
        } else {
            box.querySelector("header button").onclick = () => box.close();
            box.addEventListener("close", () => box.remove());
            document.body.append(box);
            box.showModal();
        }

        const area = box.querySelector(".map-area"), info = box.querySelector(".map-info");
        const action = (label, run) => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = label;
            button.onclick = run;
            info.append(document.createElement("br"), button);
        };
        try {
            const svg = area.querySelector("svg");
            await drawWorld(svg);
            const update = panZoom(svg, area.querySelector(".map-zoom"));
            // Storage can lag by a minute, so trust the saved copy of our own pin
            const own = mine();
            const pins = (await api("GET")).filter(p => p.pid !== own?.pid || !own);
            if (own?.pid && !own.removed) pins.push(own);
            // Only an owner can see this one, out in the ocean
            if (!showNY && !(window.tashMods || []).includes("nolore") && localStorage.getItem("tash-owner") === "1") pins.push({ name: "????", lat: -48, lon: -123,
                country: "nowhere", date: "1982-09-19", note: "we are inside the server. ssh in, then: who" });
            const isOwn = p => Boolean(own?.pid) && p.pid === own.pid;
            const countries = new Set(pins.map(p => p.country).filter(Boolean)).size;
            box.querySelector(".map-count").textContent = `● ${pins.length} ${pins.length === 1 ? "node" : "nodes"} in ${countries} ${countries === 1 ? "country" : "countries"}`;
            // People in the same area share one marker
            const areas = new Map();
            pins.forEach(pin => {
                const key = pin.lat + "," + pin.lon;
                areas.set(key, [...(areas.get(key) || []), pin]);
            });
            const node = box.querySelector(".map-node");
            let timer;
            const hideLater = () => {
                clearTimeout(timer);
                timer = setTimeout(() => { node.hidden = true; }, 3000);
            };
            // Stays while the mouse is on it, so long lists can be read
            node.onpointerenter = () => clearTimeout(timer);
            node.onpointerleave = hideLater;
            const show = people => {
                node.replaceChildren(...[
                    people.length > 1 ? `${people.length} people in this area` : null,
                    ...[...people].sort((a, b) => isOwn(b) - isOwn(a)).map(p => ({ own: isOwn(p), report: p.note && p.pid && !isOwn(p) ? p.pid : null,
                        text: `${isOwn(p) ? "> " : ""}${p.name} · ${p.country} · joined ${p.date}` + (p.note ? `\n“${p.note}”` : "") }))
                ].filter(Boolean).map(entry => {
                    const line = document.createElement("div");
                    line.style.whiteSpace = "pre-wrap";
                    line.textContent = entry.text ?? entry;
                    if (entry.own) line.style.color = "#ff9f43";
                    if (entry.report) {
                        const flag = document.createElement("button");
                        flag.type = "button";
                        flag.textContent = "! report note";
                        flag.onclick = async () => {
                            flag.disabled = true;
                            try {
                                await api("POST", { report: entry.report });
                                flag.textContent = "reported, ty";
                            } catch (error) {
                                flag.textContent = error.message;
                            }
                        };
                        line.append(" ", flag);
                    }
                    return line;
                }));
                node.hidden = false;
                node.scrollTop = 0;
                hideLater();
            };
            areas.forEach(people => {
                const at = { x: people[0].lon + 180, y: 90 - people[0].lat };
                const dot = make("circle", { cx: at.x, cy: at.y, r: 2, class: "map-pin", tabindex: 0,
                    role: "button", "aria-label": people.map(p => p.name).join(", ") });
                dot.dataset.count = people.length;
                if (people.some(isOwn)) dot.style.fill = "#ff9f43";
                dot.onclick = () => show(people);
                dot.onkeydown = event => { if (event.key === "Enter") show(people); };
                svg.append(dot);
                if (people.length > 1) {
                    const label = make("text", at);
                    label.textContent = people.length;
                    svg.append(label);
                }
            });
            update();
            info.textContent = `${pins.length} on the map. Click a pin.`;
            const unlocked = localStorage.getItem("tash-ny2027") === "1";
            if (!showNY || (unlocked && Date.now() < new Date(2027, 0, 8).getTime()))
                action(showNY ? "Leave my 2027 note" : "Add / update my pin", () => { if (!host) box.close(); invite(); });
            if (Date.now() >= new Date(2027, 0, 1).getTime() - 12 * 3600000)
                action(showNY ? "Back to visitor map" : new Date().getFullYear() >= 2028 ? "Last Year's 2027 Map" : "2027 Map",
                    () => { showNY = !showNY; openMap(host); });
            action("Remove my pin", async () => {
                try {
                    await api("DELETE");
                    remember("no");
                    saveMine({ pid: mine()?.pid, removed: true });
                    openMap(host);
                }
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
            Want to appear on the visitor map? Everyone can see your name, note and a rough area (about 100 km).
            <input maxlength="20" placeholder="Name (optional)" aria-label="Name (optional)">
            <input maxlength="100" placeholder="Note for the world (optional)" aria-label="Note (optional)">
            <span class="actions"><button type="button">Put me on the map</button><button type="button">No thanks</button></span>
            <p></p></div>`;
        const [yes, no] = card.querySelectorAll("button");
        const note = card.querySelector("p");
        no.onclick = () => { remember("no"); card.remove(); };
        yes.onclick = async () => {
            yes.disabled = true;
            try {
                const [name, note] = [...card.querySelectorAll("input")].map(input => input.value);
                saveMine(await api("POST", { name, note }));
                remember("yes");
                card.remove();
                refresh();
            } catch (error) {
                note.textContent = error.message;
                yes.disabled = false;
            }
        };
        document.body.append(card);
    }

    // The map sits on the page, under the release notes
    let host = null;
    const notes = document.getElementById("release-notes");
    if (notes) {
        const section = document.createElement("section");
        section.id = "map";
        section.innerHTML = '<div class="container"><div class="section-label">06 / COMMUNITY</div><h2>Who’s here</h2><p class="section-description">Drag to pan. Use + and − or Ctrl + scroll to zoom. Click a marker.</p></div>';
        (document.getElementById("changelog") || notes).after(section);
        host = section.firstElementChild;
    }
    const refresh = () => openMap(host);

    const link = document.createElement("a");
    link.href = "#map";
    link.textContent = "Map";
    link.onclick = event => {
        event.preventDefault();
        if (host) host.parentElement.scrollIntoView();
        else openMap();
    };
    document.querySelector(".nav-links")?.append(link);
    if (window.tashRestore) window.tashRestore.map = () => (openMap(), document.querySelector("dialog.mapwin"));

    if (host) openMap(host);

    // Ask new visitors once, and only if the map is actually working
    if (!remembered() && document.querySelector(".nav-links")) api("GET").then(invite).catch(() => {});
})();
