# Dazxneltraz Agent

Web AI chat (Node.js/Express) dengan panel admin multi Base URL / multi API Key, auto-detect model, auto-fallback, analisis foto & file, Deep Thinking, serta generate foto/video/lagu.

## Jalankan
```bash
npm install
cp .env.example .env   # lalu ganti ADMIN_PASSWORD
node --env-file=.env server/index.mjs   # atau: set env lalu npm start
```
Chat: `/` · Admin: `/admin.html`

## Struktur
- `public/` — frontend (index.html, app.js, style.css, admin.html, admin.js). Tanpa API key.
- `server/index.mjs` — Express + routing `/api/*`.
- `server/adapter.mjs` — jembatan Express ⇄ handler Web-standard.
- `server/api/*.mjs` — handler `(Request) => Response`: chat, admin, models, media, file.
- `server/lib/core.mjs` — system prompt developer, provider store (file JSON), fallback, token admin.
- `data/` — `providers.json` & media hasil generate (di luar folder publik, diabaikan git).

## Deploy tanpa VPS (Vercel / Cloudflare Pages)
Serverless tidak punya disk, jadi konfigurasi provider disimpan di **Upstash Redis** (gratis, REST). Buat database di upstash.com (atau lewat Vercel Marketplace → Upstash), ambil `REST URL` dan `REST TOKEN`.

Environment Variables (kedua platform): `ADMIN_USER`, `ADMIN_PASSWORD`, `ADMIN_TOKEN_SECRET` (acak), `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (di Vercel nama `KV_REST_API_URL`/`KV_REST_API_TOKEN` juga dikenali).

**Vercel**: push repo ke GitHub → Import di vercel.com → Framework "Other" → Deploy. `vercel.json` & folder `api/` sudah siap.
**Cloudflare Pages**: Connect repo → Build command kosong, Output directory `public` → isi env di Settings → Variables and Secrets. Folder `functions/` & `wrangler.toml` sudah siap.

Batasan serverless: media hasil generate dikirim sebagai data URL (maks ~3,5 MB) atau URL asli provider; body request Vercel maks 4,5 MB (gambar dikompres di klien); fungsi Vercel Hobby maks 60 dtk.

## Catatan keamanan
Provider & API key hanya tersimpan di server (`data/providers.json`, mode 600) dan tidak pernah dikirim ke browser publik; panel admin hanya menampilkan key tersamar.
