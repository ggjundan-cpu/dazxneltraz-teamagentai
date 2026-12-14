// Dazxneltraz Agent — server Express. Menyajikan /public dan merutekan /api/* ke handler.
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { wrap } from "./adapter.mjs";
import chat from "./api/chat.mjs";
import admin from "./api/admin.mjs";
import models from "./api/models.mjs";
import media from "./api/media.mjs";
import file from "./api/file.mjs";
import { adminConfigured } from "./lib/core.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.resolve(here, "../public");
const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.disable("x-powered-by");
if (process.env.TRUST_PROXY) app.set("trust proxy", process.env.TRUST_PROXY);

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  next();
});

// Body mentah dibaca adapter (tanpa express.json) agar stream chat & unggahan gambar base64 tetap utuh.
app.post("/api/chat", wrap(chat));
app.post("/api/media", wrap(media));
app.get("/api/models", wrap(models));
app.get("/api/file/*", wrap(file));
app.all("/api/admin/:action", wrap(admin));
app.use("/api", (req, res) => res.status(404).json({ error: { message: "Endpoint tidak ditemukan." } }));

app.get("/health", (req, res) => res.json({ ok: true }));
app.use(express.static(PUBLIC, { extensions: ["html"], index: "index.html", dotfiles: "ignore", maxAge: "5m" }));

app.listen(PORT, () => {
  console.log(`Dazxneltraz Agent berjalan di http://localhost:${PORT}`);
  if (!adminConfigured()) console.warn("PERINGATAN: ADMIN_USER / ADMIN_PASSWORD belum diatur; login admin dinonaktifkan.");
});
