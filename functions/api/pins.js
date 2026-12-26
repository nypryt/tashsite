// Visitor map storage. Needs a KV binding called PINS and a secret called SALT
const json = (data, status = 200) => Response.json(data, { status });

// One pin per network. Only a salted hash of the IP address is used, as the key
async function pinKey(request, env) {
    const ip = request.headers.get("CF-Connecting-IP") || "local";
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(env.SALT + ip));
    return "pin:" + [...new Uint8Array(bytes)].slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join("");
}

export async function onRequest({ request, env }) {
    if (!env.PINS || !env.SALT) return json({ error: "Map is not set up" }, 503);

    if (request.method === "GET") {
        const { keys } = await env.PINS.list({ prefix: "pin:" });
        return json(keys.map(k => k.metadata).filter(Boolean));
    }

    // Only our own pages may add or remove pins
    if (request.headers.get("Origin") !== new URL(request.url).origin)
        return json({ error: "Not allowed" }, 403);
    const key = await pinKey(request, env);

    if (request.method === "DELETE") {
        await env.PINS.delete(key);
        return json({ ok: true });
    }
    if (request.method !== "POST") return json({ error: "Not allowed" }, 405);

    const lat = Number(request.cf?.latitude), lon = Number(request.cf?.longitude);
    if (!request.cf?.latitude || !Number.isFinite(lat + lon))
        return json({ error: "Couldn't work out your area" }, 422);

    const body = await request.json().catch(() => ({}));
    const name = String(body.name || "").replace(/[\p{C}<>]/gu, "").trim().slice(0, 20);
    const pin = {
        name: name || "Anonymous",
        lat: Math.round(lat), // whole degrees: roughly 100 km, not your address
        lon: Math.round(lon),
        country: request.cf.country || "",
        date: new Date().toISOString().slice(0, 10)
    };
    await env.PINS.put(key, "", { metadata: pin });
    return json(pin);
}
