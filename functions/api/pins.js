// Visitor map storage. Needs a KV binding called PINS and a secret called SALT
const json = (data, status = 200) => Response.json(data, { status });

// Each browser gets its own pin. Keys hold only salted hashes, never the IP
async function hash(text) {
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(bytes)].slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join("");
}
const clean = (value, length) =>
    String(value || "").replace(/[\p{C}<>]/gu, "").trim().slice(0, length);
const PER_NETWORK = 10; // stops one person flooding the map

// The 2027 note map takes new notes from New Year's Eve until a week into the year
const NY_OPEN = Date.UTC(2026, 11, 30, 22), NY_CLOSE = Date.UTC(2027, 0, 8, 12);

export async function onRequest({ request, env }) {
    if (!env.PINS || !env.SALT) return json({ error: "Map is not set up" }, 503);

    if (request.method === "GET") {
        const prefix = new URL(request.url).searchParams.get("ny") === "2027" ? "ny2027:" : "pin:";
        const { keys } = await env.PINS.list({ prefix });
        // A note reported from 3 different networks gets hidden
        const reports = (await env.PINS.list({ prefix: "report:" })).keys;
        const hidden = pid => reports.filter(k => k.name.startsWith(`report:${pid}:`)).length >= 3;
        return json(keys.map(k => k.metadata).filter(Boolean)
            .map(pin => pin.pid && hidden(pin.pid) ? { ...pin, note: "" } : pin));
    }

    // Only our own pages may add or remove pins
    if (request.headers.get("Origin") !== new URL(request.url).origin)
        return json({ error: "Not allowed" }, 403);
    const body = await request.json().catch(() => ({}));
    if (request.method === "POST" && /^[0-9a-f]{24}$/.test(body.report)) {
        const who = await hash(env.SALT + (request.headers.get("CF-Connecting-IP") || "local"));
        await env.PINS.put(`report:${body.report}:${who}`, "");
        return json({ ok: true });
    }
    const id = clean(body.id, 60);
    if (!id) return json({ error: "Refresh the page and try again" }, 400);
    if (body.ny && request.method === "POST" && (Date.now() < NY_OPEN || Date.now() > NY_CLOSE))
        return json({ error: "The 2027 map is closed" }, 403);
    const network = (body.ny ? "ny2027:" : "pin:") + await hash(env.SALT + (request.headers.get("CF-Connecting-IP") || "local"));
    const key = `${network}:${await hash(env.SALT + id)}`;

    if (request.method === "DELETE") {
        await env.PINS.delete(key);
        return json({ ok: true });
    }
    if (request.method !== "POST") return json({ error: "Not allowed" }, 405);

    const lat = Number(request.cf?.latitude), lon = Number(request.cf?.longitude);
    if (!request.cf?.latitude || !Number.isFinite(lat + lon))
        return json({ error: "Couldn't work out your area" }, 422);

    const { keys } = await env.PINS.list({ prefix: network + ":" });
    if (keys.length >= PER_NETWORK && !keys.some(k => k.name === key))
        return json({ error: "Too many pins from this network" }, 429);

    const pin = {
        pid: await hash("public:" + key), // lets a browser recognise its own pin
        name: clean(body.name, 20) || "Anonymous",
        note: clean(body.note, 100),
        lat: Math.round(lat), // whole degrees: roughly 100 km, not your address
        lon: Math.round(lon),
        country: request.cf.country || "",
        date: new Date().toISOString().slice(0, 10)
    };
    await env.PINS.put(key, "", { metadata: pin });
    return json(pin);
}
