// Adapter tipis: menjalankan handler Web-standard (Request -> Response) di Node/Express.
// Di Vercel/Cloudflare cukup ekspor handler yang sama (lihat README), tanpa adapter ini.
import { Readable } from "node:stream";

export function toWebRequest(req, res, maxBody = 40 * 1024 * 1024) {
  const url = `${req.protocol || "http"}://${req.headers.host || "localhost"}${req.originalUrl || req.url}`;
  const ctl = new AbortController();
  // Batalkan upstream hanya bila klien memutus koneksi sebelum respons selesai.
  res.on("close", () => { if (!res.writableEnded) ctl.abort(new Error("client closed")); });
  const hasBody = !["GET", "HEAD"].includes(req.method);
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (v != null) headers.set(k, Array.isArray(v) ? v.join(", ") : v);
  let size = 0;
  const body = hasBody
    ? new ReadableStream({
        start(c) {
          req.on("data", (ch) => {
            size += ch.length;
            if (size > maxBody) { c.error(new Error("Body terlalu besar")); req.destroy(); return; }
            c.enqueue(new Uint8Array(ch));
          });
          req.on("end", () => c.close());
          req.on("error", (e) => c.error(e));
        },
      })
    : undefined;
  return new Request(url, { method: req.method, headers, body, signal: ctl.signal, duplex: "half" });
}

export async function sendWebResponse(response, res) {
  res.status(response.status);
  response.headers.forEach((v, k) => res.setHeader(k, v));
  if (!response.body) return res.end();
  res.flushHeaders?.();
  const stream = Readable.fromWeb(response.body);
  stream.on("error", () => res.destroy());
  stream.pipe(res);
}

export const wrap = (handler) => async (req, res) => {
  try {
    await sendWebResponse(await handler(toWebRequest(req, res)), res);
  } catch (e) {
    if (res.headersSent) return res.end();
    const tooBig = /terlalu besar/.test(String(e && e.message));
    res.status(tooBig ? 413 : 500).json({ error: { message: tooBig ? "Permintaan terlalu besar." : "Kesalahan server internal." } });
    if (!tooBig) console.error("[api]", e);
  }
};
