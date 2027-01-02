// Stable / Preview / Old / Ancient tabs for downloads and release notes
(() => {
    // "V.1.2.2" -> "1.2.2", "pre-0.12" -> "0.12"
    const version = r => r.tag_name.match(/\d+(\.\d+)*/)?.[0] || "0";

    // Compares number by number, so 1.2.10 is newer than 1.2.9
    const newer = (a, b) =>
        version(b).localeCompare(version(a), undefined, { numeric: true });

    // Drop leftover files named after a different version
    function clean(release) {
        const own = `tash_${version(release)}_`;
        if (release.assets.some(a => a.name.startsWith(own)))
            release.assets = release.assets.filter(a =>
                !/^tash_\d+(\.\d+)+_/.test(a.name) || a.name.startsWith(own));
        return release;
    }

    function sortChannels(all) {
        const sorted = all.filter(r => !r.draft).map(clean).sort(newer);
        const stable = sorted.find(r => !r.prerelease);
        const preview = sorted.find(r =>
            r.prerelease && (!stable || newer(r, stable) < 0));
        return {
            stable: stable ? [stable] : [],
            preview: preview ? [preview] : [],
            old: sorted.filter(r => r !== stable && r !== preview)
        };
    }

    const set = (id, value) => document.getElementById(id).textContent = value;
    const bar = document.createElement("div");
    bar.className = "channels";
    document.querySelector("#os-downloads .release-top").before(bar);
    const picker = document.createElement("select");
    picker.setAttribute("aria-label", "Older version");
    picker.hidden = true;

    let channels = null;
    let channel = "stable";
    let failure = "Loading releases...";

    function show(release) {
        currentRelease = release || null;
        const message = failure || `There is no ${channel} release right now.`;
        set("release-tag", release ? channel.toUpperCase() : "NONE");
        set("release-date", release
            ? `${release.tag_name} · Published: ${new Date(release.published_at).toLocaleDateString()}`
            : message);

        const notes = document.getElementById("notes");
        if (release?.body_html) notes.innerHTML = release.body_html;
        else notes.textContent = release?.body || message;

        if (!release) set("download-groups", message);
        else if (selectedOS) renderDownloads();
        else set("download-groups", "Select your operating system above.");
    }

    // Fetched only when someone opens the Ancient tab
    let ancient = null;
    async function loadAncient() {
        set("release-date", "Loading ancient releases...");
        set("download-groups", "Loading...");
        try {
            const response = await fetch(
                "https://api.github.com/repos/nypryt/Tash-Old/releases?per_page=100",
                { headers: { Accept: "application/vnd.github.full+json" } });
            if (!response.ok) throw new Error();
            ancient = (await response.json()).filter(r => !r.draft && r.tag_name !== "unknown").sort(newer);
        } catch {
            ancient = null;
        }
        if (channel === "ancient") choose("ancient", true);
    }

    function choose(name, loaded) {
        channel = name;
        document.getElementById("all-releases").href =
            `https://github.com/nypryt/${name === "ancient" ? "Tash-Old" : "Tash"}/releases`;
        [...bar.querySelectorAll("button")].forEach(b =>
            b.setAttribute("aria-pressed", b.dataset.channel === name));
        const list = (name === "ancient" ? ancient : channels?.[name]) || [];
        picker.hidden = (name !== "old" && name !== "ancient") || !list.length;
        picker.replaceChildren(...list.map((r, i) => new Option(r.tag_name, i)));
        if (name === "ancient" && !ancient && !loaded) return loadAncient();
        show(list[0]);
    }

    picker.onchange = () => show(
        (channel === "ancient" ? ancient : channels.old)[picker.value]);

    ["stable", "preview", "old", "ancient"].forEach(name => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "button";
        button.dataset.channel = name;
        button.textContent = name.toUpperCase();
        button.onclick = () => choose(name);
        bar.append(button);
    });
    bar.append(picker);

    async function load() {
        try {
            const response = await fetch(
                "https://api.github.com/repos/nypryt/Tash/releases?per_page=100",
                { headers: { Accept: "application/vnd.github.full+json" } });
            if (!response.ok) throw new Error(response.status === 403
                ? "GitHub rate limit reached. Try again later."
                : `GitHub request failed (${response.status}).`);
            channels = sortChannels(await response.json());
            failure = "";
        } catch (error) {
            failure = error.message;
        }
        // The top button always uses the stable release
        currentRelease = channels?.stable[0] || null;
        if (currentRelease) updateHeroDownload();
        // NEW badge for 2 days after a release or preview is published
        bar.querySelectorAll("button").forEach(button => {
            const release = ["stable", "preview"].includes(button.dataset.channel) &&
                channels?.[button.dataset.channel][0];
            if (release && Date.now() - new Date(release.published_at) < 2 * 86400000) {
                const badge = document.createElement("span");
                badge.textContent = "NEW";
                badge.style.cssText = "margin-left:8px;padding:0 6px;background:#7ee0ae;color:#000;font:700 10px/16px monospace";
                button.append(badge);
            }
        });
        choose(channel);
    }

    choose("stable");
    load();
})();

// Full changelog. The preview tab only appears when preview has something newer
(async () => {
    const box = document.getElementById("changelog-text");
    const tabs = document.getElementById("changelog-tabs");
    if (!box) return;
    const get = async branch => {
        const response = await fetch(`https://raw.githubusercontent.com/nypryt/Tash/refs/heads/${branch}/CHANGELOG.md`);
        if (!response.ok) throw new Error(response.status);
        return (await response.text()).trim();
    };
    const version = text => text.match(/^##.*?(\d+(\.\d+)+)/m)?.[1] || "0";
    const show = text => { box.innerHTML = DOMPurify.sanitize(marked.parse(text)); box.scrollTop = 0; };
    try {
        const [main, preview] = await Promise.all([get("main"), get("preview").catch(() => "")]);
        show(main);
        const order = version(preview).localeCompare(version(main), undefined, { numeric: true });
        if (!preview || !(order > 0 || (order === 0 && preview.length > main.length))) return;
        [["STABLE", main], ["PREVIEW", preview]].forEach(([label, text], i) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "button";
            button.textContent = label;
            button.setAttribute("aria-pressed", i === 0);
            button.onclick = () => {
                [...tabs.children].forEach(b => b.setAttribute("aria-pressed", b === button));
                show(text);
            };
            tabs.append(button);
        });
        tabs.hidden = false;
    } catch {
        box.textContent = "Couldn’t load the changelog. Try again later.";
    }
})();
