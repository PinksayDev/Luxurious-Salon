# Environment variables

Settings that change between your computer and the live site, or that are secret, are kept
in **environment variables** instead of in the code.

| File | Used by | Committed to GitHub? |
|---|---|---|
| `frontend/.env.example` | Template for the frontend | ✅ Yes — placeholders only |
| `frontend/.env.local` | Your real frontend settings | ❌ Never |
| `backend/.env.example` | Template for the backend | ✅ Yes — placeholders only |
| `backend/.env` | Your real backend settings | ❌ Never |

In production the real values are typed into the **Vercel** and **Render** dashboards
instead of files.

## Frontend (`frontend/.env.local` · Vercel)

> Anything starting with `NEXT_PUBLIC_` is visible to visitors' browsers.
> Never put passwords or keys in the frontend.

| Variable | Example | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:3002` · `https://luxrious-look-api.onrender.com` | Where the backend lives. Used for the `/api` forwarding. No trailing slash. |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` · `https://your-site.vercel.app` | The website's own address, for SEO links and social previews. |

## Backend (`backend/.env` · Render)

| Variable | Secret? | Example | Purpose |
|---|---|---|---|
| `PORT` | No | `3002` | Port on your PC. Render sets this automatically. |
| `NODE_ENV` | No | `development` / `production` | Switches production-only behaviour on. |
| `DATABASE_URL` | **Yes** | `postgresql://…-pooler…neon.tech/neondb?sslmode=verify-full` | Neon **pooled** connection, used by the running app. Use `sslmode=verify-full` (encrypted + server identity checked). |
| `DIRECT_URL` | **Yes** | `postgresql://…neon.tech/neondb?sslmode=require` | Neon **direct** connection, used only for migrations. Keep `sslmode=require` here — Prisma's migration tool doesn't accept `verify-full`. |
| `DATABASE_POOL_MAX` | No | `5` | Optional: maximum open database connections (default 10). |
| `CORS_ORIGINS` | No | `http://localhost:3000,https://your-site.vercel.app` | Website addresses allowed to call the API. Comma-separated. |
| `TRUST_PROXY_HOPS` | No | `1` locally, `2` on Render | How many proxies sit in front of the API, so rate limits see each visitor's real IP. On Render behind Vercel's `/api` forwarding there are two (Vercel + Render). |
| `CSRF_SECRET` | **Yes** | 96 random hex characters | Signs anti-forgery tokens for admin actions. |
| `SESSION_TTL_HOURS` | No | `8` | How long an admin stays logged in. |
| `COOKIE_SECURE` | No | `false` locally, `true` in production | Sends the login cookie over HTTPS only. |
| `SALON_TIMEZONE` | No | `Asia/Kolkata` | Defines "today" when rejecting past booking dates. |
| `CLOUDINARY_CLOUD_NAME` | No | `your-cloud-name` | Your Cloudinary account name. |
| `CLOUDINARY_API_KEY` | **Yes** | — | Cloudinary key. |
| `CLOUDINARY_API_SECRET` | **Yes** | — | Cloudinary secret. |
| `CLOUDINARY_FOLDER` | No | `luxrious-look` | Folder in Cloudinary where uploads are stored. |
| `GOOGLE_PLACES_API_KEY` | No | — | Server-side Google Maps Platform key with only **Places API (New)** enabled. Shows Google reviews in the Reviews section. Never expose it to the frontend. |
| `GOOGLE_PLACE_ID` | No | — | The salon's verified Google Place ID. Find it with `npm run google:find-place` (in `backend`). |
| `GOOGLE_REVIEWS_CACHE_MINUTES` | No | `60` | How long fetched reviews are reused before Google is asked again (5–1440). |

### Generating a random secret
```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
Use a different value on your PC and in production.

### Where to find Neon's two connection strings
In the Neon console, open your project → **Connect**. Toggle **Connection pooling** on for
`DATABASE_URL` (the hostname contains `-pooler`) and off for `DIRECT_URL`.
