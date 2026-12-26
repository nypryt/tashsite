// Setup window shown after pressing a download link
(() => {
    const ua = navigator.userAgent;
    const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ||
        navigator.userAgentData?.mobile === true ||
        (/Mac|Linux/i.test(ua) && navigator.maxTouchPoints > 1 &&
            matchMedia("(pointer: coarse)").matches);
    window.tashMobile = mobile;

    function steps(file) {
        // Tash-Old files. Their .dmg files are plain programs, not disk images
        if (/^tash(installer|_portable)_/.test(file)) {
            if (file.endsWith(".exe")) return [
                ["Open the downloaded file and follow what it asks."]];
            const list = [["This is a program, so run it from a terminal in your downloads folder:", `chmod +x ${file}\n./${file}`]];
            if (file.endsWith(".dmg"))
                list.push(["Don’t double-click it. If macOS blocks it and you trust it, run:", `xattr -d com.apple.quarantine ${file}`]);
            return list;
        }

        const unix = file.match(/_(linux|darwin|freebsd)_/)?.[1];

        if (/_setup\.exe$/.test(file)) return [
            ["Open the downloaded file and type YES to accept the Terms."],
            ["Open a new terminal and run:", "tash"]];

        if (/portable\.zip$/.test(file)) return [
            ["Extract the zip, open the folder and run:", ".\\tash.cmd"]];

        if (/portable\.tar\.gz$/.test(file)) return [
            ["In your downloads folder, run:", `tar -xzf ${file}\ncd ${file.split("_").slice(0, 2).join("-")}-portable\n./tash.sh`]];

        if (unix) {
            const list = [["In your downloads folder, run:", `chmod +x ${file}\n./${file}`]];
            if (unix === "darwin")
                list.push(["If macOS blocks it, check the file against SHA256SUMS, then run:", `xattr -d com.apple.quarantine ${file}`]);
            list.push(/_installer$/.test(file)
                ? ["Type YES to accept the Terms, then open a new terminal and run:", "tash"]
                : ["This is the plain program. Accept the Terms on first run. It does no setup."]);
            return list;
        }

        return [["Open a terminal in your downloads folder and run:", `.\\${file}`]];
    }

    function open(title, list, action) {
        document.getElementById("setup")?.remove();
        const box = document.createElement("dialog");
        box.id = "setup";
        box.className = "term setup";
        box.style.color = "#eeeef5";
        box.innerHTML = '<div class="term-bar"><span></span><button type="button" aria-label="Close">X</button></div><div class="setup-body"></div>';
        box.querySelector("span").textContent = title;
        box.querySelector("button").onclick = () => box.close();
        box.addEventListener("close", () => box.remove());

        const body = box.querySelector(".setup-body");
        list.forEach(([text, code]) => {
            const p = document.createElement("p");
            p.textContent = "> " + text;
            body.append(p);
            if (code) {
                const pre = document.createElement("pre");
                pre.textContent = code;
                body.append(pre);
            }
        });
        if (action) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "button";
            button.textContent = action.label;
            button.onclick = () => { box.close(); action.run(); };
            body.append(button);
        }
        box.dataset.restore = JSON.stringify({ kind: "setup", title, list });
        document.body.append(box);
        box.showModal();
        return box;
    }

    const ios = /iPhone|iPad|iPod|Macintosh/i.test(ua);
    const OLD = "https://github.com/nypryt/Tash-Old/releases/download/V.1.1.2/";

    function termux() {
        const box = open("TASH on Android (Termux)", [
        ["On phones, only the Ancient version can be installed, using Termux. Get Termux from F-Droid, then run:", "pkg update\npkg install curl"],
        ["Check your processor. These steps need aarch64:", "uname -m"],
        ["Download Tash V.1.1.2 and run it:", `curl -L -o tash ${OLD}tash_portable_linuxarm.elf\nchmod +x tash\n./tash`],
        ["If uname showed x86_64, use tash_portable_linux64.elf instead. 32-bit phones are not supported."],
        ["Modern Tash uses the Tailscale command line to link devices. It isn’t built into Tash, and unrooted Termux can’t use it with the Android app, so we don’t offer modern Tash on mobile yet. We will try."],
        ["Ancient Tash is no longer updated and some Tailscale features are limited. Install the Tailscale Android app if you want networking."]
    ], {
        label: "SHOW ANCIENT DOWNLOADS",
        run: () => {
            if (!window.selectOS) return (location.href = "/#downloads");
            selectOS("linux");
            document.querySelector('[data-channel="ancient"]').click();
            document.getElementById("downloads").scrollIntoView();
        }
    });
        box.dataset.restore = '{"kind":"termux"}';
        return box;
    }

    const unavailable = () => open("TASH — unavailable",
        [["Sorry, Tash is unavailable on iPhone and iPad. On Android, the Ancient version runs in Termux. Modern Tash needs a computer."]]);

    Object.assign(window.tashRestore || {}, {
        setup: data => open(data.title, data.list),
        termux: () => termux()
    });

    document.addEventListener("click", event => {
        const link = event.target.closest("a");
        if (!link) return;
        const isFile = link.href.includes("/releases/download/");

        if (mobile && (isFile || link.id === "hero-download")) {
            // Android may download the Ancient Linux files
            const works = !ios && /Tash-Old\/.*linux(arm|64)\.elf$/.test(link.href);
            if (!works) event.preventDefault();
            ios ? unavailable() : termux();
            return;
        }
        if (!isFile || link.href.endsWith("SHA256SUMS")) return;

        const file = decodeURIComponent(link.href.split("/").pop());
        open("SETUP — " + file, [...steps(file),
            ["Need more help? See the Wiki section on this page."]]);
    });

    if (mobile && document.getElementById("hero-download")) {
        const button = document.getElementById("hero-download");
        button.textContent = ios
            ? "UNAVAILABLE ON MOBILE"
            : "ANDROID: ANCIENT ONLY (TERMUX)";
    }
})();
