# Local setup

Step-by-step guide to running Luxrious Look Salon on your own computer.

## 1. Requirements

| Tool | Version | Check with |
|---|---|---|
| Node.js | 20.19 or newer (developed on 24) | `node -v` |
| npm | 11 or newer (developed on 12) | `npm -v` |

## 2. Install dependencies

Open a terminal in VS Code (**Terminal → New Terminal**). It opens in the project folder.

```powershell
cd frontend
npm install
cd ..\backend
npm install
cd ..
```

- `cd` moves into a folder; `cd ..` goes back up one level.
- `npm install` downloads the packages listed in that folder's `package.json` into
  `node_modules/` and records exact versions in `package-lock.json`.
- In `backend/`, it also runs `prisma generate` automatically (the `postinstall` script),
  which creates the database code in `src/generated/prisma/`.
- The first install can take several minutes per folder.

### About "install scripts" (npm 12)
npm 12 blocks packages from running setup scripts unless they are approved. The backend's
`package.json` already approves the four that need it (`argon2`, `prisma`,
`@prisma/engines`, `esbuild`) in its `allowScripts` section, pinned to exact versions.
If you upgrade one of them later, npm will list it as unreviewed; approve the new version
with `npm install-scripts approve <package>`.

## 3. Create your private settings files

```powershell
copy frontend\.env.example frontend\.env.local
copy backend\.env.example backend\.env
```

`copy` makes your own settings file from the template. The defaults already work for
local development. Database and Cloudinary values are filled in during Phase 5–6.
See [environment-variables.md](environment-variables.md) for what each value means.

## 3b. Set up the database (once)

1. Create a free project at [neon.tech](https://neon.tech).
2. Click **Connect** and copy two connection strings into `backend/.env`:
   - **Connection pooling ON** (address contains `-pooler`) → `DATABASE_URL`, ending in `?sslmode=verify-full`
   - **Connection pooling OFF** → `DIRECT_URL`, ending in `?sslmode=require`
3. Create the tables, add the starting content, and create your admin login:

```powershell
cd backend
npm run prisma:deploy   # creates the tables (applies prisma/migrations)
npm run db:check        # confirms the database, Admin table and admin account count
npm run seed            # adds the 6 services and 7 gallery photos (only into empty tables)
npm run seed:admin      # asks for your email and a password (hidden as you type)
```

`npm run seed` is safe to repeat — it never overwrites what you've changed in the admin panel.
If `db:check` reports zero admin accounts, run `npm run seed:admin` and create the first account.
The password is entered only in the terminal and stored as an Argon2 hash. If that email already
exists, the command asks for explicit confirmation before resetting its password and signing out
its existing sessions. Do not paste the password into chat or commit it to a file.
Alternatively, after starting both servers, visit `/admin/setup` and create the first account
through the site. That public setup is closed by the backend immediately after the first admin
is saved; later visits show a link to the login page. The terminal `seed:admin` command remains
available for a secure, explicit password reset.

### Changing the database design later
Edit `backend/prisma/schema.prisma`, then run `npm run prisma:migrate -- --name describe-the-change`.
This creates a new file in `prisma/migrations/` (commit it) and applies it to your database.
In production, `npm run prisma:deploy` applies any new migration files.

## 4. Run the project

Use **two terminals** (click **+** in the terminal panel for a second one).

**Terminal 1 — backend**
```powershell
cd backend
npm run start:dev
```
Check it: open http://localhost:3002/api/health → `{"status":"ok"}`

**Terminal 2 — frontend**
```powershell
cd frontend
npm run dev
```
Open http://localhost:3000

Both commands watch your files and restart/reload automatically. Stop either with **Ctrl + C**.

## 5. Other useful commands

| Run inside | Command | What it does |
|---|---|---|
| `frontend` | `npm run build` | Production build (what Vercel runs). |
| `frontend` | `npm run typecheck` | Checks TypeScript for mistakes without building. |
| `backend` | `npm run build` | Generates the Prisma client and compiles to `dist/` (what Render runs). |
| `backend` | `npm start` | Runs the compiled build from `dist/`. |
| `backend` | `npm run typecheck` | Checks TypeScript for mistakes. |
| `backend` | `npm run prisma:validate` | Checks `prisma/schema.prisma` for errors. |
| `backend` | `npm run db:check` | Checks the Neon connection, Admin table, and number of admin accounts without showing account details. |
| `backend` | `npm run prisma:migrate` | Applies schema changes to the development database *(Phase 5)*. |
| `backend` | `npm run prisma:studio` | Opens a visual database browser *(after Phase 5)*. |
| `backend` | `npm run seed:admin` | Creates the first admin account *(Phase 6)*. |

## Troubleshooting

| Problem | Fix |
|---|---|
| `Port 3000 is in use` / `EADDRINUSE` | Another copy is still running. Stop it with Ctrl + C in its terminal, or close that terminal. |
| `Cannot find module '../generated/prisma'` | Run `npm run prisma:generate` inside `backend`. |
| Frontend shows API errors | Make sure the backend terminal is running and `/api/health` answers. |
