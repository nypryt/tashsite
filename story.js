// The Line: the story that wakes in the sudo shell after either first ending
(() => {
    const KEY = "tash-story";
    const fresh = () => ({ v: 2, met: {}, again: {}, read: {}, end: null, ach: [], runs: 0, step: 0 });
    const load = () => {
        try {
            const s = JSON.parse(localStorage.getItem(KEY));
            if (s?.v === 2) return s;
            return { ...fresh(), ach: Array.isArray(s?.ach) ? s.ach : [] };
        } catch { return fresh(); }
    };
    const noLore = () => (window.tashMods || []).includes("nolore");
    const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
    const COLOR = { kai: 32, mira: 36, del: 90, init: 33 };
    const ENDS = { air: "DEAD AIR", lie: "A KIND LIE", keeper: "THE KEEPER", reaped: "NOBODY WAITED", seven: "73" };
    const FOOT = { air: "no signal.", lie: "she said thank you.", keeper: "only you know.", reaped: "3 removed. 0 read.", seven: "73" };

    const NIGHT = ["19/09/82", "23:40 HIM  ... --- ...", "23:41 HIM  MADE YOU LOOK", "", "23:42 HIM  DID YOU LAUGH",
        "23:42 HIM  YOU LAUGHED. GOOD. I CANT HEAR IT FROM HERE SO I JUST ASSUME", "", "23:47 HIM  TELL MUM THE SOCKS WERE THE RIGHT CALL",
        "23:49 HIM  WEATHER COMING. NORMAL FOR DOWN HERE. DONT START", "23:50 HIM  GO TO BED DEL", "23:50 HIM  SK", "", "      (no reply sent)"];
    const FILES = {
        "/archive/card.txt": "FROM THE SHIP'S HANDBOOK\nCQ   calling anyone\nSK   end of contact. switching off.\n73   best regards. how you answer a goodbye.\n\nin pencil: an operator who has died is called a silent key.\nin other pencil, much later: i hate this card",
        "/archive/12-09-82.log": "one week earlier\n23:40 HIM  ... --- ...\n23:41 HIM  MADE YOU LOOK\n23:41 HER  I AM GOING TO BREAK THE SET\n23:43 HIM  YOU CANT. YOU BUILT HALF OF IT\n23:52 HIM  SK\n23:52 HER  73 IDIOT",
        "/archive/drafts.txt": "never sent\n1983  i laughed. i am sorry i laughed.\n1986  the ship was lost on the 20th. i keep writing the 19th.\n1991  i built a thing that will not hang up. you would call it badly wired.\n2009  there is a woman here now. she counts. i let her. it is company.\n2011  a kid got in. very fast. asks about a sister. i did not stop that one either."
    };

    window.tashStory = ({ commands, files, say, term, scene, choose }) => {
        let first = null;
        try { first = localStorage.getItem("tash-ending"); } catch {}
        if (!first) return null;
        const s = load();
        const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
        commands.achievements = () => say(s.ach.length ? s.ach.join("\n") : "none yet.");
        if (noLore()) return null;

        // "kai|text" speaks in colour; an empty line is silence
        const tell = async lines => {
            for (const raw of lines) {
                const [, who, text] = raw.match(/^(kai|mira|del|init)\|(.*)$/) || [];
                const name = who === "del" && !s.read.night && !s.read.log ? "????" : who;
                say(who ? `\x1b[${COLOR[who]}m${name}:\x1b[0m ${text}` : raw);
                await pause(raw ? 950 : 2100);
            }
        };
        const award = name => {
            if (s.ach.includes(name)) return;
            s.ach.push(name);
            save();
            say(`\x1b[33m[achievement] ${name}\x1b[0m`);
        };
        const ask = async (options, replies) => {
            const i = await choose(options);
            await tell(replies[i]);
            return i;
        };
        const paint = () => {
            Object.assign(files, { "/archive": null, "/sessions": null }, FILES);
            files["/sessions/1982.buffer"] = "[the line is still open]";
            if (["air", "reaped"].includes(s.end)) delete files["/sessions/1982.buffer"];
            if (s.end === "seven") files["/sessions/1982.buffer"] = NIGHT.join("\n").replace("(no reply sent)", "73");
        };
        const finish = async (end, lines) => {
            await tell(["", ...lines, "", `\x1b[35m=== ENDING: ${ENDS[end]} ===\x1b[0m`]);
            s.end = end;
            save();
            award(ENDS[end]);
            paint();
            document.title = FOOT[end];
        };
        const beep = code => {
            try {
                const audio = new AudioContext();
                let t = audio.currentTime + .1;
                for (const c of code) {
                    if (c === " ") { t += .25; continue; }
                    const length = c === "." ? .09 : .27, tone = audio.createOscillator(), gain = audio.createGain();
                    gain.gain.value = localStorage.getItem("tash-mute") === "1" ? 0 : .06;
                    tone.connect(gain).connect(audio.destination);
                    tone.start(t);
                    tone.stop(t + length);
                    t += length + .09;
                }
            } catch {}
        };

        const FIRST = {
            kai: async () => {
                await tell(s.runs ? ["kai|wait. i know u.", "kai|u restarted it. do u know we feel that?"]
                    : ["kai|yo. u can see me? ok thats new.", "kai|i speedran admin. nine minutes. told nobody, thats the sad part."]);
                await tell(["", "kai|my little sister was nine when i sat down. did she get her license?"]);
                return ask(["I don't know.", "I'm sure she did."], [
                    ["kai|...yeah. thanks for not making one up."],
                    ["kai|yeah? what colour car.", "", "kai|its ok. nice of u to try."]]);
            },
            mira: async () => {
                await tell(["mira|6,142. the number of times i have read the log.", "mira|i was night shift, hospital IT. i kept things up so people could sleep.",
                    "mira|nobody noticed when i stopped. that is the job done well, i suppose."]);
                return ask(["Somebody noticed.", "What's your theory about this place?"], [
                    ["mira|you cannot know that.", "", "mira|say it again anyway."],
                    ["mira|free(1) released us. you are seeing a cache.", "mira|do not look at me like that. it is a good theory. it is the only one with an end."]]);
            },
            del: async () => {
                await tell(["del|is it still september", "del|i built this so a session would not drop. the line kept cutting out.",
                    "del|he used to send ... --- ... to make me run to the set. one night i laughed at the real one."]);
                return ask(["Who was he?", "You trapped three people."], [
                    ["del|my brother. radio operator, on a ship about as far from land as a ship gets."],
                    ["del|yes.", "del|i made a thing that did not know how to say goodbye. then it would not let anybody."]]);
            }
        };
        const SECOND = {
            kai: async () => {
                await tell(["kai|i had a list. things to tell my sister, Jo.", "kai|1. clutch then gas. 2. dont buy the first car u see.", "kai|3 was gonna be something huge. i never thought of anything huge enough."]);
                return ask(["Call Mum.", "Stalling is fine. Start it again."], [
                    ["kai|thats not huge.", "", "kai|...thats the one i didnt do."],
                    ["kai|lol thats about the car.", "", "kai|no its not, is it."]]);
            },
            mira: async () => {
                await tell(["mira|i need to report an error. mine.", "mira|in 2009 i opened her buffer. one line. it was a joke. it was going fine.",
                    "mira|if she read it she might shut this down, and where would i be.", "mira|so i counted.",
                    "mira|the warning on the oldest page was me. i thought the New Year job was coming for us."]);
                return ask(["You should have told her.", "You were scared."], [
                    ["mira|yes. i have had six thousand chances."], ["mira|do not be generous.", "", "mira|thank you."]]);
            },
            del: async () => {
                await tell(["del|you have been in the archive. so you know my name. he was the only one who used it like that.", "del|did you read the nineteenth."]);
                return ask(["No. It's yours.", "I'll read it with you."], [
                    ["del|forty-four years it has been only mine. that is the trouble."],
                    ["del|...", "del|nobody has offered to sit there."]]);
            }
        };

        commands.talk = name => {
            const who = { kai: "kai", mira: "mira", "????": "del", 1982: "del", del: "del" }[name];
            if (!who) return say("talk: who? try ps");
            if (s.end) return say("talk: no such process");
            const stage = s.step >= 1 ? "again" : "met";
            if (who in s[stage]) return say("(they are waiting for you.)");
            scene(async () => {
                s[stage][who] = await (stage === "met" ? FIRST : SECOND)[who]();
                save();
                award((stage === "met" ? "MET " : "KNOW ") + who.toUpperCase());
                if (s.step === 0 && Object.keys(s.met).length === 3) {
                    s.step = 1;
                    save();
                    await tell(["", "init|all three have been heard. the table should clear.", "", "init|it has not.",
                        "init|not you, guest. guest is an account.", "init|i mean you. the one holding the screen. it is late where you are, or it is not. i cannot tell.",
                        "init|you can close this whenever you like. they cannot. remember that you are the different one.",
                        "", "\x1b[35m=== ACT II: /archive ===\x1b[0m", "(cd /archive, read everything, then talk to them again)"]);
                } else if (s.step === 1 && Object.keys(s.again).length === 3) {
                    await tell(["", "(/sessions/1982.buffer will open now, if you know how a line closes)"]);
                }
            });
        };

        const cat = commands.cat;
        commands.cat = name => {
            const file = String(name || "").split("/").pop();
            if (file === "1982.buffer" && !s.end) {
                if (s.step !== 1 || Object.keys(s.again).length < 3 || !s.read.card)
                    return say(s.step === 2 ? "(it is waiting for a reply)" : "[the line is still open]\nit will not open for one person. hear all three, twice. and learn /archive/card.txt");
                return scene(async () => {
                    s.read.night = true;
                    await tell(["", ...NIGHT, "", "", "del|i cannot look. tell me what it says."]);
                    const pick = await choose(["Read it to her. Every word.", "Say he forgave her.", "Say it's only static."]);
                    if (pick === 1) return finish("lie", ["del|he never once said that. he did not talk like that.", "", "del|you are very kind.", "del|i will close it anyway. i am tired. i will not know what he said.", "mira|she left without the data.", "kai|let her have it mira."]);
                    if (pick === 2) return finish("keeper", ["del|oh.", "del|then i will keep waiting. it has to be in there somewhere.", "kai|bro. i watched u read it.", "init|new owner of one unread message: you."]);
                    await tell(["you read it out. at DID YOU LAUGH she stops you.", "", "del|again.", "you read it again.", "", "del|he asked.",
                        "del|forty-four years i thought i laughed at him dying.", "del|he was asking me to.", "", "",
                        "del|the weather took the ship the next day. not that night. that night he went to bed.",
                        "del|i have not. i never answered him.", "del|i am a process that ended. i cannot send it.", "", "(the line is yours: send <reply>)"]);
                    s.step = 2;
                    save();
                });
            }
            cat(name);
            const key = { "card.txt": "card", "12-09-82.log": "log", "drafts.txt": "drafts" }[file];
            if (key && Object.keys(files).some(f => f.endsWith("/" + file))) { s.read[key] = true; save(); }
        };

        commands.send = (...words) => {
            const text = words.join(" ").trim().toLowerCase();
            if (!text) return say("usage: send <message>");
            if (s.end === "seven") return scene(() => tell(["that was not saved and not sent.", "if it was meant for someone, it can only reach them from you.", "", "73."]));
            if (s.end || s.step < 2) return say("send: nobody is listening on this line.");
            if (text !== "73" && text !== "73 idiot") return say("the set hums. that is not how a line closes.");
            if (s.step === 2) return scene(async () => {
                const idiot = text === "73 idiot";
                beep("--... ...--");
                await tell(["--... ...--", "", "", "nothing comes back. nothing was supposed to.", "", "del|oh.", "del|that is all it was.", "del|two digits. i had them the whole time."]);
                if (idiot) { await tell(["", "del|you read the whole file.", "she is laughing. nobody here has heard that before.", "kai|...i didnt know she could do that."]); award("YOU READ THE WHOLE FILE"); }
                await tell(["", s.again.kai ? "kai|3. if u stall, start it again. nobody is as mad as u think. thats for Jo." : "kai|3. call mum. shes allowed to worry. thats for Jo.",
                    "kai|thanks for the company. actually.", "",
                    "mira|6,144.", "mira|no. i am not finishing that one. somebody else can keep things up. goodnight.", "",
                    s.met.del ? "del|the first thing you told me was what i had done. you were right. stay that kind." : "del|you asked who he was before you asked what i did. i noticed.",
                    "del|leave the New Year job where it is. it only hurts things nobody has listened to.",
                    "del|the date in your help.txt. it made that up. it cannot file anyone under a day it has not had. you were never stuck here.",
                    "", "", "del|go to bed.", "del|SK", "", ""]);
                s.step = 3;
                save();
            });
            scene(async () => {
                beep("--... ...--");
                await tell(["--... ...--", "", "", "[1982] exit status: 0", "init|no zombie processes.", "",
                    `the clock moves. ${new Date().toDateString()}.`, "it has not been september here for some time.", "",
                    "the line is clear.", "if there is something you have meant to say to somebody, you can: send <it>",
                    "it is not saved. it is not sent. it is only so you hear it once."]);
                await finish("seven", []);
            });
        };

        commands.mail = () => say("From: init (PID 1)\nSubject: " + (s.end ? "afterwards\n\nthe line has been " + (s.end === "seven" ? "quiet. that is what a closed line sounds like." : "left as you left it. sudo reboot, if you want to be someone else.")
            : "your children\n\n3 exited. nobody waited for them.\n" + (first === "freed" ? "you ran free. i saw memory come back. i did not see anyone leave." : "you stayed. ask them what that costs.") + "\nps, then talk <name>"));
        commands.ps = () => say(["  PID STAT CMD", "    1 Ss   init",
            ...(s.end && s.end !== "keeper" ? [] : s.end ? [" 1982 S    ????"] : [` 1982 Z    ${s.read.log || s.read.night ? "del" : "????"}`, " 2009 Z    mira", " 2011 Z    kai"]),
            ` ${new Date().getFullYear()} R+   you`].join("\n"));
        commands.man = topic => say({ free: "free - display amount of free and used memory.\nit frees nothing and nobody.", sudo: "sudo - dont.", wait: "wait - read how a child ended. until someone does, it stays.", send: "send - transmit on the open line." }[topic] || "No manual entry.");
        commands.kill = () => say("kill: they are already dead. that is the problem.");
        commands.reaper = commands.reboot = () => say("permission denied");

        const confirm = (question, yes, run) => scene(async () => {
            say(question);
            if (await choose([yes, "Not yet."]) === 0) await run();
        });
        const rm = commands.rm;
        const root = {
            reaper: flag => {
                if (s.end || flag !== "--now") return say("usage: sudo reaper --now");
                confirm("Removes every ended session without reading it.", "Run it.", () => finish("reaped",
                    ["kai|wait wait", "mira|finally.", "del|he is still on the line.", "", "3 sessions removed. 0 read."]));
            },
            rm: (...args) => {
                if (s.end || !String(args[args.length - 1]).endsWith("1982.buffer")) return rm(...args);
                confirm("Delete a message nobody has finished reading?", "Delete it.", () => finish("air",
                    ["del|what did you", "", "del|what was in it.", "", "nobody can answer that now.", "mira|6,144."]));
            },
            reboot: () => confirm("Start over? They might remember.", "Reboot.", async () => {
                Object.assign(s, { met: {}, again: {}, read: {}, end: null, step: 0, runs: s.runs + 1 });
                save();
                paint();
                await tell(["rebooting...", "", "it is september."]);
            })
        };
        paint();
        if (!s.end) say("You have new mail.");
        return root;
    };

    const end = load().end;
    if (end && !noLore() && document.getElementById("hero-download"))
        document.querySelector("footer")?.append(Object.assign(document.createElement("div"),
            { textContent: FOOT[end], style: "text-align:center;margin-top:14px;font:11px monospace;opacity:.55" }));
})();
