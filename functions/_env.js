// Salin Environment Variables Cloudflare ke process.env (dibaca core.mjs).
export const loadEnv = (env) => { for (const [k, v] of Object.entries(env || {})) if (typeof v === "string") process.env[k] = v; };
