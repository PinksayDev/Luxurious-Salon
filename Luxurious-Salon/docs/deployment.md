# Deployment checklist

Written for: you, deploying the salon website for the first time.

The whole site — public pages, admin panel and the booking/admin API — is **one Next.js project** in the `frontend/` folder. It is deployed to **Vercel** and uses **Neon** (database) and **Cloudinary** (photos). There is no separate backend service.

Deploy in this order: **Neon → Cloudinary → Vercel**.

---

## 1. Neon (database)

- [ ] Create a project in Neon (region closest to Pune, for example Singapore or Mumbai if offered).
- [ ] Copy **two** connection strings from the dashboard:
  - [ ] **Pooled** (hostname contains `-pooler`) → will be `DATABASE_URL`, ending in `?sslmode=verify-full`
  - [ ] **Direct** (hostname without `-pooler`) → will be `DIRECT_URL`, ending in `?sslmode=require`
- [ ] Create the tables in Neon once, without changing your local settings. In PowerShell, inside `frontend/`:

  ```powershell
  $env:DIRECT_URL = "<the Neon direct string>"
  npm run prisma:deploy
  ```

  Your `.env.local` keeps pointing at the local database for development. The Neon string lives only in Vercel and in this one command.

## 2. Cloudinary (photos)

- [ ] Open the Cloudinary dashboard → Settings → API Keys.
- [ ] Note: **Cloud name**, **API key**, **API secret**.

## 3. Vercel (website + admin + API)

- [ ] Import the GitHub repository in Vercel.
- [ ] Set **Root Directory** to `frontend`. The framework (Next.js) is detected automatically.
- [ ] `frontend/vercel.json` runs the site's server code in Singapore (`sin1`), next to the Neon database. If you ever move the database to another region, change it there too (check **Settings → Functions → Function Region**).
- [ ] Environment variables (Vercel → Settings → Environment Variables):

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | your Vercel address, for example `https://your-site.vercel.app` |
| `DATABASE_URL` | Neon **pooled** string (from step 1) |
| `DIRECT_URL` | Neon **direct** string (from step 1) |
| `CSRF_SECRET` | a random string of 32+ characters (see the command below) |
| `COOKIE_SECURE` | `true` |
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

- [ ] Deploy. The build command (`prisma generate && next build`) runs automatically.
- [ ] Open `https://<your-vercel-address>/api/health`. It should show `{"success":true,"data":{"status":"ok"}}`.
- [ ] Open the Vercel address and check the homepage loads, the services and gallery show, and a test booking appears in the admin panel.

**Database tables:** run `npm run prisma:deploy` once against Neon (step 1) so the tables exist before the first visit.

## 4. Create the admin account

The simplest way is the environment login. Add these two variables in Vercel (same names as in `frontend/.env.example`):

| Variable | Value |
| --- | --- |
| `ADMIN_USERNAME` | the owner's email, for example `pinksay.dev@gmail.com` |
| `ADMIN_PASSWORD` | a strong password (12+ characters, letters and numbers) |

Then sign in at `/admin/login` with those values. The owner account is created in Neon automatically the first time it signs in.

Alternatives: the first visit to `/admin/setup` creates an owner account (only while no admin exists), or run `npm run seed:admin` from `frontend/` with the Neon strings in `.env.local`.

**Keep the environment password secret.** It is never stored in the code, and anyone with access to the Vercel settings can read it. Change it there if it is ever exposed; the old password stops working on the next deploy.

Do **not** run `npm run seed:samples` on the live database; it adds fake bookings.

## 5. Final checks

- [ ] Log in at `https://<your-vercel-address>/admin/login` with the admin account.
- [ ] Make a test booking from the website, then confirm it appears in Appointments.
- [ ] Upload a gallery photo in the admin panel and confirm it shows on the website.
- [ ] Open the site on a phone and try "Add to Home Screen".
- [ ] Remove any test bookings or sample customers before going live (admin panel → Appointments and Customers).

## Limits to know about

- **Vercel Hobby is for non-commercial use.** A paying salon should use Vercel Pro or Cloudflare Pages / Netlify (see the hosting notes).
- **Login attempt limits are per server instance.** Vercel can run several instances, so the limits are a speed bump, not a hard guarantee. Add a shared store (Upstash Redis, free tier) if you need strict limits.
- **Photo uploads** need the three Cloudinary values; without them the admin panel shows "Photo uploads are not set up yet".

## Never do

- Never commit `.env` or `.env.local` files. Only the `.env.example` templates belong in Git.
- Never reuse the local database password for Neon.
- Never run `seed:samples` on the live database.
