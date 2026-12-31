// Act I of the long story. It wakes up in the sudo shell after either first ending.
(() => {
    const KEY = "tash-story";
    const fresh = () => ({ v: 1, said: {}, waited: {}, end: null, ach: [] });
    const load = () => {
        try {
            const s = JSON.parse(localStorage.getItem(KEY));
            if (s && s.v === 1 && s.said && s.waited && Array.isArray(s.ach)) return s;
        } catch {}
        return fresh(); // missing or damaged progress starts clean
    };
    const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
    const firstEnding = () => { try { return localStorage.getItem("tash-ending"); } catch { return null; } };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pause = ms => new Promise(resolve => setTimeout(resolve, calm ? 0 : ms));

    const NAMES = { kai: "kai", mira: "mira", "1982": "old", "????": "old" };
    const PID = { old: 1982, mira: 2009, kai: 2011 };
    const HUE = { kai: 32, mira: 36, old: 90, init: 33 };
    const LABEL = { kai: "kai", mira: "mira", old: "????", init: "init" };
    const line = (who, text) => `\x1b[${HUE[who]}m${LABEL[who]}:\x1b[0m ${text}`;

    const TALK = {
        kai: {
            open: ["yo. u can see me? ok thats new.", "dont look at me like that. i was speedrunning admin. any%. got it in nine minutes.", "",
                "do u know if my little sister got her license. she was nine when i sat down."],
            choices: ["I don't know.", "I'm sure she did.", "Why does that matter now?"],
            replies: [["...yeah. ok.", "thanks for not making one up."],
                ["yeah? what color car.", "", "thought so. its fine. nice of u to try."],
                ["because i was supposed to be the one teaching her.", "wow. ok."]]
        },
        mira: {
            open: ["6,142.", "that is how many times i have counted the log. it is the only thing here that does not change.", "",
                "my theory: free works. it released us. anything you see now is a cache."],
            choices: ["Your theory is right.", "free only reports memory. It releases nobody.", "What did you do before this?"],
            replies: [["good.", "then why are you still talking to a cache?"],
                ["", "i read that page. roughly six thousand days ago.", "i chose not to understand it."],
                ["night shift. hospital IT. i kept things running so other people could sleep.", "nobody noticed when i stopped."]]
        },
        old: {
            open: ["is it still september", "sorry. it is always september in here.", "",
                "i built this so a session would never drop. the line kept cutting out. i did not want to lose him mid sentence."],
            choices: ["Who was he?", "You trapped three people.", "It isn't September."],
            replies: [["my brother. radio operator. a ship about as far from land as a ship can get.", "he sent ... --- ... as a joke, to make me run to the set.", "", "one night i thought it was the joke."],
                ["yes.", "i made a thing that did not know how to say goodbye.", "then it would not let anyone."],
                ["...", "what year", "", "no. do not tell me. i stopped counting at one."]]
        }
    };

    // Each goodbye depends on what you said to them
    const LAST = {
        kai: [["you didnt lie to me. so ill believe u when u say its ok.", "if u ever meet a Jo who stalls at green lights. be nice."],
            ["the car was blue btw. in my head.", "thanks for the blue car."],
            ["it still matters. thats the whole thing.", "ok. now im ready."]],
        mira: [["you agreed with me. that was kind. it was also wrong.", "correct the log: i was here."],
            ["you corrected me. nobody has done that since 2009.", "i was wrong, and i was here."],
            ["log this: she kept things running.", "then she rested."]],
        old: [["his last message is still in the buffer. i never read it.", "not today. but someone should."],
            ["i cannot fix what i did to them.", "i can stop doing it."],
            ["that long.", "it is very late, then. i should hang up."]]
    };

    const NOTES = {
        kai: "things to tell Jo\n1. clutch, THEN gas\n2. dont buy the first car u see\n3.",
        mira: "count 6,142\n|||| |||| |||| ||\nnote to self: do not read free(1) again",
        old: "19/09/82. wind low. visibility good. his signal strong.\n23:40 ... --- ...\n23:41 (i laughed)"
    };

    const MAN = {
        free: "FREE(1)\n  free - display amount of free and used memory.\n  Memory taken back is not the same as a finished process.\nSEE ALSO\n  wait(2)",
        wait: "WAIT(2)\n  wait for a child and read its exit status.\n  A child that exits and is never waited for stays a zombie.",
        kill: "KILL(1)\n  A zombie cannot be killed. It is already dead.",
        sudo: "SUDO(8)\n  sudo - dont.\nBUGS\n  it is not a bug.",
        reaper: "REAPER(8)\n  removes defunct sessions without reading them.\n  reaper --now runs it early.\nAUTHOR\n  ????"
    };

    const TITLES = { status: "EXIT STATUS 0", reaped: "NOBODY WAITED", forever: "UPTIME: FOREVER" };
    const FOOT = { status: "0 zombie processes", reaped: "3 sessions removed. 0 read.", forever: "uptime: still counting" };

    window.tashStory = ({ commands, files, say, term, scene, choose }) => {
        const first = firstEnding();
        if (!first) return null;
        const s = load();

        const tell = async lines => {
            for (const text of lines) {
                say(text);
                await pause(text ? 800 : 1400); // silence matters
            }
        };
        const speak = (who, lines) => tell(lines.map(text => text ? line(who, text) : ""));
        const award = name => {
            if (s.ach.includes(name)) return;
            s.ach.push(name);
            save(s);
            say(`\x1b[33m[achievement] ${name}\x1b[0m`);
        };

        // Files appear and change as the story moves
        const refresh = () => {
            Object.assign(files, { "/var": null, "/var/spool": null, "/sessions": null });
            const year = new Date().getFullYear();
            const days = Math.ceil((new Date(year + 1, 0, 1) - new Date()) / 86400000);
            if (s.end === "forever" || s.end === "reaped") delete files["/var/spool/cron"];
            else files["/var/spool/cron"] = `0 0 1 1 * /usr/sbin/reaper --all-defunct\n# next run: in ${days} day(s)\n# added 19/09/82. i am sorry.\n# to remove: crontab -r   (i never could)`;
            Object.entries(PID).forEach(([who, pid]) => {
                if (s.waited[who] || s.end === "reaped") delete files["/sessions/" + pid];
                else files["/sessions/" + pid] = who in s.said ? NOTES[who] : "[private. talk to them first]";
            });
            if (s.end === "status") files["/sessions/exit_status"] = "1982: 0\n2009: 0\n2011: 0";
            if (s.said.old === 0) files["/sessions/1982.buffer"] = "[the line is still open]";
        };

        const finish = async (end, script) => {
            await tell(["", ...script, "", `\x1b[35m=== ENDING: ${TITLES[end]} ===\x1b[0m`]);
            s.end = end;
            save(s);
            award(TITLES[end]);
            refresh();
            document.title = FOOT[end];
            say("You have new mail. (sudo reboot replays Act I. achievements stay.)");
        };

        const cat = commands.cat;
        commands.cat = name => {
            if (/cron$/.test(name || "") && !s.end) award("ITS COMING");
            cat(name);
        };
        commands.mail = () => {
            const body = {
                status: "the table is clean. one session remains: yours.\nit is still running. that is allowed.",
                reaped: "three entries removed.\ni will never know how they exited.",
                forever: "no job is scheduled. nothing will ever end them now.\nis that what you meant?"
            }[s.end] || `3 children exited. nobody waited for them.\n${first === "freed"
                ? "you ran free. i saw the memory come back. i did not see anyone leave."
                : "you stayed. they stayed too. ask them what it costs."}\ntry: ps, then talk <name>`;
            say(`From: init (PID 1)\nSubject: ${s.end ? "afterwards" : "your children"}\n\n${body}`);
        };
        commands.man = topic => say(Object.hasOwn(MAN, topic) ? MAN[topic] : "No manual entry. Try free, wait, kill, sudo.");
        commands.ps = () => {
            const rows = ["  PID STAT CMD", "    1 Ss   init"];
            if (s.end !== "reaped") Object.entries(PID).forEach(([who, pid]) => {
                if (!s.waited[who]) rows.push(` ${pid} ${s.end === "forever" ? "S   " : "Z   "} ${LABEL[who]}${s.end === "forever" ? "" : " <defunct>"}`);
            });
            rows.push(`${String(new Date().getFullYear()).padStart(5)} R+   you`);
            say(rows.join("\n"));
        };
        commands.kill = name => say(NAMES[name] ? `kill: ${LABEL[NAMES[name]]} is already dead. that is the problem.` : "kill: no such process");

        commands.talk = name => {
            const who = NAMES[name];
            if (!who) return say("talk: who? try ps");
            if (s.waited[who] || s.end === "reaped" || s.end === "status") return say("talk: no such process");
            if (s.end === "forever") return say(line(who, { kai: "what year is it. no wait. ok, what year.", mira: "6,143. i started again.", old: "still september. it is all right. it has to be." }[who]));
            if (who in s.said) return say(line(who, "(looks at you, and waits)"));
            scene(async () => {
                const talk = TALK[who];
                await speak(who, talk.open);
                const pick = await choose(talk.choices);
                s.said[who] = pick;
                save(s);
                await speak(who, talk.replies[pick]);
                award("MET " + LABEL[who].toUpperCase());
                refresh();
            });
        };

        commands.wait = name => {
            const who = NAMES[name];
            if (!who || s.end) return say("wait: no such child");
            if (!(who in s.said)) return say("wait: you do not know them yet.");
            if (s.waited[who]) return say("wait: already read.");
            scene(async () => {
                await speak(who, LAST[who][s.said[who]]);
                await tell(["", `[${PID[who]}] exit status: 0`]);
                s.waited[who] = true;
                save(s);
                refresh();
                if (["kai", "mira", "old"].every(w => s.waited[w])) await finish("status", [
                    line("init", "three statuses read. no zombies."), "",
                    line("kai", "oh. the window is actually closing this time."),
                    line("mira", "6,143. last one."),
                    line("old", "goodnight.")]);
            });
        };

        const confirm = (question, yes, run) => scene(async () => {
            say(question);
            if (await choose([yes, "Not yet."]) === 0) await run();
        });
        const root = {
            reaper: flag => {
                if (s.end) return say("reaper: nothing to do");
                if (flag !== "--now") return say("usage: sudo reaper --now");
                confirm("This removes every defunct session without reading it.", "Run it.", () => finish("reaped", [
                    line("kai", "wait wait did u not read the manual"),
                    line("mira", s.said.mira === 1 ? "so this is what you meant. nobody reads it." : "finally."),
                    line("old", "he is still on the line."), "", "", "reaped 3 sessions. 0 exit statuses read."]));
            },
            crontab: flag => {
                if (s.end) return say("crontab: no crontab for root");
                if (flag !== "-r") return say("usage: sudo crontab -r");
                confirm("With no reaper, nothing will ever end them.", "Remove it.", () => finish("forever", [
                    line("kai", "so we just... stay?"),
                    line("mira", "uptime: indefinite. logging it."),
                    line("old", s.said.old === 1 ? "you are doing what i did." : "thank you. i could not do it myself.")]));
            },
            reboot: () => confirm("Start Act I over? Achievements are kept.", "Reboot.", async () => {
                Object.assign(s, { said: {}, waited: {}, end: null });
                save(s);
                delete files["/sessions/exit_status"];
                delete files["/sessions/1982.buffer"];
                refresh();
                await tell(["rebooting...", "", "it is september."]);
            })
        };
        commands.reaper = () => say("reaper: permission denied");
        commands.crontab = () => say("crontab: permission denied");
        commands.reboot = () => say("reboot: permission denied");
        commands.achievements = () => say(s.ach.length ? `${s.ach.length}/7\n` + s.ach.join("\n") : "none yet.");

        refresh();
        if (!s.end) say("You have new mail.");
        return root;
    };

    // After an ending the homepage is not quite the same
    const end = load().end;
    if (end && document.getElementById("hero-download")) {
        const note = document.createElement("div");
        note.textContent = FOOT[end];
        note.style.cssText = "text-align:center;margin-top:14px;font:11px monospace;opacity:.55";
        document.querySelector("footer")?.append(note);
    }
})();
