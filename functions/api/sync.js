// Website accounts keyed by a Tash web code. Needs a D1 database bound as DB
const json = (data, status = 200) => Response.json(data, { status });

export async function onRequest({ request, env }) {
    if (!env.DB) return json({ error: "Accounts are not set up yet" }, 503);
    if (request.method !== "POST" || request.headers.get("Origin") !== new URL(request.url).origin)
        return json({ error: "Not allowed" }, 403);

    const body = await request.json().catch(() => ({}));
    if (!/^TWEB-[0-9a-f]{40}$/.test(body.code))
        return json({ error: "That isn’t a web code. Run: tash net webcode" }, 400);
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body.code));
    const id = [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");

    await env.DB.prepare("CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, data TEXT)").run();

    if (body.action === "load") {
        const row = await env.DB.prepare("SELECT data FROM accounts WHERE id = ?").bind(id).first();
        return json({ data: row ? JSON.parse(row.data) : null });
    }
    if (body.action === "delete") {
        await env.DB.prepare("DELETE FROM accounts WHERE id = ?").bind(id).run();
        return json({ ok: true });
    }
    const data = JSON.stringify(body.data || {});
    if (body.action !== "save" || data.length > 4000) return json({ error: "Not allowed" }, 400);
    await env.DB.prepare("INSERT OR REPLACE INTO accounts VALUES (?, ?)").bind(id, data).run();
    return json({ ok: true });
}
