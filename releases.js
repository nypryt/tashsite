// Stable / Pre-release switch for downloads and release notes
(() => {
    const bar = document.createElement("div");
    bar.className = "channels";
    document.querySelector("#os-downloads .release-top").before(bar);

    const cache = {};
    let wanted = "stable";

    async function getRelease(channel) {
        if (cache[channel]) return cache[channel];
        const url = "https://api.github.com/repos/nypryt/Tash/releases" +
            (channel === "stable" ? "/latest" : "?per_page=30");
        const response = await fetch(url, {
            headers: { Accept: "application/vnd.github.full+json" }
        });
        if (response.status === 404) return null;
        if (!response.ok) throw new Error(
            response.status === 403
                ? "GitHub rate limit reached. Try again later."
                : `GitHub request failed (${response.status}).`);
        const data = await response.json();
        if (channel === "stable") return (cache[channel] = data);

        const list = data
            .filter(r => r.prerelease && !r.draft)
            .sort((a, b) => new Date(b.published_at) - new Date(a.published_at));
        if (!list.length) return null;
        fillPicker(list);
        return (cache[channel] = list[0]);
    }

    // Lets visitors pick older pre-releases, newest first
    const picker = document.createElement("select");
    picker.setAttribute("aria-label", "Pre-release version");
    picker.hidden = true;
    let prereleases = [];

    function fillPicker(list) {
        prereleases = list;
        picker.replaceChildren(...list.map((r, i) => new Option(r.tag_name, i)));
    }

    picker.onchange = () => {
        cache.pre = prereleases[picker.value];
        show(cache.pre);
    };

    function show(release, message) {
        currentRelease = release;
        const set = (id, value) => document.getElementById(id).textContent = value;
        set("release-tag", !release ? "NONE" : release.prerelease ? "PRE-RELEASE" : "STABLE");
        set("release-date", release
            ? `${release.tag_name} · Published: ${new Date(release.published_at).toLocaleDateString()}`
            : message);

        const notes = document.getElementById("notes");
        if (release?.body_html) notes.innerHTML = release.body_html;
        else notes.textContent = release?.body || "No release notes available.";

        if (!release) set("download-groups", message);
        else if (selectedOS) renderDownloads();
        else set("download-groups", "Select your operating system above.");
    }

    async function choose(channel) {
        wanted = channel;
        [...bar.children].forEach(b =>
            b.setAttribute("aria-pressed", b.dataset.channel === channel));
        let release = null, message = channel === "stable"
            ? "There is no stable release yet."
            : "There is no pre-release right now.";
        try {
            release = await getRelease(channel);
        } catch (error) {
            message = error.message;
        }
        if (wanted !== channel) return;
        picker.hidden = channel !== "pre" || !release;
        show(release, message);
    }

    [["stable", "STABLE (LATEST)"], ["pre", "PRE-RELEASE"]].forEach(([channel, label]) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "button";
        button.dataset.channel = channel;
        button.textContent = label;
        button.setAttribute("aria-pressed", channel === "stable");
        button.onclick = () => choose(channel);
        bar.append(button);
    });
    bar.append(picker);
})();
