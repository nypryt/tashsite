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

    function open(title, list) {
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
        document.body.append(box);
        box.showModal();
    }

    const unavailable = () => open("TASH — unavailable",
        [["Sorry, Tash is unavailable on mobile. Visit this page on a Windows, Linux, macOS or FreeBSD computer."]]);

    document.addEventListener("click", event => {
        const link = event.target.closest("a");
        if (!link) return;
        const isFile = link.href.includes("/releases/download/");

        if (mobile && (isFile || link.id === "hero-download")) {
            event.preventDefault();
            unavailable();
            return;
        }
        if (!isFile || link.href.endsWith("SHA256SUMS")) return;

        const file = decodeURIComponent(link.href.split("/").pop());
        open("SETUP — " + file, [...steps(file),
            ["Need more help? See the Wiki section on this page."]]);
    });

    if (mobile) {
        const button = document.getElementById("hero-download");
        button.textContent = "UNAVAILABLE ON MOBILE";
    }
})();
