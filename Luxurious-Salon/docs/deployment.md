# Deployment checklist

Written for: you, deploying the salon website for the first time.

The live site uses four services:

| Part | Service | Settings folder |
| --- | --- | --- |
| Website (frontend) | Vercel | `frontend/` |
| API (backend) | Render | `backend/` |
| Database | Neon (PostgreSQL) | — |
| Photos | Cloudinary | — |

Deploy in this order: **Neon → Render → Vercel**, because each step needs the address from the one before it. Keep the values you collect in a private note, not in the code.

---

## 1. Neon (database)

- [ ] Create a project in Neon (region closest to Pune, for example Singapore or Mumbai if offered).
- [ ] Copy **two** connection strings from the dashboard:
  - [ ] **Pooled** (hostname contains `-pooler`) → will be `DATABASE_URL`, ending in `?sslmode=verify-full`
  - [ ] **Direct** (hostname without `-pooler`) → will be `DIRECT_URL`, ending in `?sslmode=require`

## 2. Cloudinary (photos)

- [ ] Open the Cloudinary dashboard → Settings → API Keys.
- [ ] Note: **Cloud name**, **API key**, **API secret**.

## 3. Render (backend API)

Create a **Web Service** from your GitHub repository.

| Setting | Value |
| --- | --- |
| Root directory | `backend` |
| Runtime | Node |
| Node version | 22 (set `NODE_VERSION=22` if Render asks) |
| Build command | `npm install && npm run build` |
| Start command | `npm run prisma:deploy && npm run start` |
| Health check path | `/api/health` |
| Instance type | Free (to test) — see the note below |

Environment variables (Render → Environment):

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Neon **pooled** string (from step 1) |
| `DIRECT_URL` | Neon **direct** string (from step 1) |
| `CORS_ORIGINS` | your Vercel address, for example `https://your-site.vercel.app` (no trailing slash) |
| `COOKIE_SECURE` | `true` |
| `TRUST_PROXY_HOPS` | `2` |
| `CSRF_SECRET` | a random string of 32+ characters (see the command below) |
| `SESSION_TTL_HOURS` | `8` |
| `SALON_TIMEZONE` | `Asia/Kolkata` |
| `CLOUDINARY_CLOUD_NAME` | from step 2 |
| `CLOUDINARY_API_KEY` | from step 2 |
| `CLOUDINARY_API_SECRET` | from step 2 |
| `CLOUDINARY_FOLDER` | `luxrious-look` |
| `GOOGLE_PLACES_API_KEY` | optional — leave empty to show the built-in reviews |
| `GOOGLE_PLACE_ID` | optional — leave empty to show the built-in reviews |

Generate `CSRF_SECRET` on your PC with:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

- [ ] Deploy. The first deploy creates the database tables automatically (`prisma:deploy` in the start command).
- [ ] Open `https://<your-render-address>/api/health` in a browser. It should show a success response.
- [ ] Copy the Render address — you need it for Vercel.

**Free tier note:** Render's free plan sleeps after 15 minutes without visitors. The first request after that can take 30–60 seconds. Upgrade to a paid instance before you take real bookings.

**After the first deploy:** open the Render **Shell** and create the admin account:

```bash
npm run seed:admin
```

Do **not** run `npm run seed:samples` on the live database; it adds fake bookings.

## 4. Vercel (website)

- [ ] Import the GitHub repository in Vercel.
- [ ] Set **Root Directory** to `frontend`. The framework (Next.js) is detected automatically.
- [ ] Environment variables (Vercel → Settings → Environment Variables):

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | your Render address, for example `https://luxurious-api.onrender.com` (no trailing slash) |
| `NEXT_PUBLIC_SITE_URL` | your Vercel address, for example `https://your-site.vercel.app` |

- [ ] Deploy.
- [ ] **If you change `NEXT_PUBLIC_API_URL` later, redeploy** — it is fixed into the website at build time.
- [ ] Open the Vercel address and check the homepage loads, the services and gallery show, and a test booking appears in the admin panel.

## 5. Final checks

- [ ] Log in at `https://<your-vercel-address>/admin/login` with the admin account.
- [ ] Make a test booking from the website, then confirm it appears in Appointments.
- [ ] Upload a gallery photo in the admin panel and confirm it shows on the website.
- [ ] Open the site on a phone and try "Add to Home Screen".
- [ ] Remove any test bookings or sample customers before going live (admin panel → Appointments and Customers).

## Never do

- Never commit `.env` files. Only the `.env.example` templates belong in Git.
- Never reuse the local database password for Neon.
- Never run `seed:samples` on the live database.
