const ALLOWED = new Set([
  "/alight/send", "/alight/verify", "/download/music-playlist", "/download/spotify",
  "/download/ytmp3", "/download/ytmp4", "/islam/jadwalsholat", "/islam/kisahnabi",
  "/islam/surah", "/random/meme", "/search/pinterest", "/search/pinterestvid",
  "/search/tiktok", "/tools/qr"
]);
function send(res, status, data) { res.status(status).setHeader("Content-Type", "application/json; charset=utf-8").setHeader("Cache-Control", "no-store"); return res.end(JSON.stringify(data)); }
export default async function handler(req, res) {
  const origin = req.headers.origin;
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || "").split(",").map(x => x.trim()).filter(Boolean);
  if (allowedOrigins.length && origin && !allowedOrigins.includes(origin)) return send(res, 403, { ok:false, error:"Origin tidak diizinkan" });
  res.setHeader("Access-Control-Allow-Origin", allowedOrigins.length ? (origin || allowedOrigins[0]) : "*");
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return send(res, 405, { ok:false, error:"Gunakan POST ke backend AMPREM" });
  const key = process.env.QSR_API_KEY;
  if (!key) return send(res, 503, { ok:false, error:"QSR_API_KEY belum diatur di Environment Variables Vercel" });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const endpoint = String(body.endpoint || "");
    const method = String(body.method || "GET").toUpperCase();
    const params = body.params && typeof body.params === "object" && !Array.isArray(body.params) ? body.params : {};
    if (!ALLOWED.has(endpoint)) return send(res, 400, { ok:false, error:"Endpoint tidak terdaftar" });
    if (!["GET", "POST"].includes(method)) return send(res, 400, { ok:false, error:"Method hanya GET atau POST" });
    const url = new URL(`https://api.qsr.web.id${endpoint}`);
    url.searchParams.set("apikey", key);
    const clean = {};
    for (const [k,v] of Object.entries(params)) {
      if (!/^[a-zA-Z0-9_-]{1,40}$/.test(k)) continue;
      if (v === undefined || v === null || typeof v === "object") continue;
      clean[k] = String(v).slice(0, 1500);
    }
    const options = { method, headers: { "Accept":"application/json" } };
    if (method === "GET") for (const [k,v] of Object.entries(clean)) url.searchParams.set(k,v);
    else { options.headers["Content-Type"] = "application/json"; options.body = JSON.stringify(clean); }
    const upstream = await fetch(url, { ...options, signal: AbortSignal.timeout(25000) });
    const text = await upstream.text();
    let data; try { data = JSON.parse(text); } catch { data = { raw:text.slice(0,12000) }; }
    return send(res, upstream.status, { ok:upstream.ok, upstreamStatus:upstream.status, data });
  } catch (error) {
    return send(res, 502, { ok:false, error: error.name === "TimeoutError" ? "QSR API timeout" : "Gagal menghubungi QSR API", detail: process.env.NODE_ENV === "development" ? error.message : undefined });
  }
}
