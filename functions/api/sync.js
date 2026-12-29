// Website accounts keyed by a Tash web code. Needs a D1 database bound as DB
const json = (data, status = 200) => Response.json(data, { status });

export async function onRequest({ request, env }) {
    if (!env.DB) return json({ error: "Accounts are not set up yet" }, 503);
    if (request.method !== "POST") return json({ error: "Not allowed" }, 403);
    const body = await request.json().catch(() => ({}));
    // "push" comes from the Tash app, which proves itself with the code alone
    if (body.action !== "push" && request.headers.get("Origin") !== new URL(request.url).origin)
        return json({ error: "Not allowed" }, 403);
    if (!/^TWEB-[0-9a-f]{40}$/.test(body.code))
        return json({ error: "That isn’t a web code. Run: tash net webcode" }, 400);
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body.code));
    const id = [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");

    await env.DB.prepare("CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, data TEXT)").run();

    await env.DB.prepare("CREATE TABLE IF NOT EXISTS dash (id TEXT PRIMARY KEY, data TEXT, at TEXT)").run();

    if (body.action === "push") {
        const known = await env.DB.prepare("SELECT id FROM accounts WHERE id = ?").bind(id).first();
        if (!known) return json({ error: "Log in on the website first" }, 404);
        const dash = JSON.stringify(body.dash || {});
        if (dash.length > 60000) return json({ error: "Too much data, try --no-files" }, 413);
        await env.DB.prepare("INSERT OR REPLACE INTO dash VALUES (?, ?, ?)")
            .bind(id, dash, new Date().toISOString()).run();
        return json({ ok: true });
    }
    if (body.action === "dash") {
        const row = await env.DB.prepare("SELECT data, at FROM dash WHERE id = ?").bind(id).first();
        return json(row ? { dash: JSON.parse(row.data), at: row.at } : { dash: null });
    }
    if (body.action === "load") {
        const row = await env.DB.prepare("SELECT data FROM accounts WHERE id = ?").bind(id).first();
        return json({ data: row ? JSON.parse(row.data) : null });
    }
    if (body.action === "delete") {
        await env.DB.prepare("DELETE FROM accounts WHERE id = ?").bind(id).run();
        await env.DB.prepare("DELETE FROM dash WHERE id = ?").bind(id).run();
        return json({ ok: true });
    }
    const data = JSON.stringify(body.data || {});
    if (body.action !== "save" || data.length > 4000) return json({ error: "Not allowed" }, 400);
    await env.DB.prepare("INSERT OR REPLACE INTO accounts VALUES (?, ?)").bind(id, data).run();
    return json({ ok: true });
}
