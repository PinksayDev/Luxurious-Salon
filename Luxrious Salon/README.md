# Luxrious Look Salon

Full-stack website and admin panel for Luxrious Look Salon.

| Part | Technology | Hosting |
| --- | --- | --- |
| `frontend/` | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 (admin only) | Vercel |
| `backend/` | NestJS 12, TypeScript, REST API, Prisma ORM 7 | Render |
| Database | PostgreSQL | Neon |
| Photo storage | Cloudinary | Cloudinary |

The original static website (`index.html`, `style.css`, `script.js`) stays in the project
root, unchanged, as the design reference.

## Project structure

```text
Luxrious Salon/
├── index.html, style.css, script.js   original static site (reference only)
├── docs/                              setup, architecture and settings guides
├── frontend/                          Next.js app — public website + /admin
│   ├── app/(site)/                    public website pages
│   ├── app/admin/                     admin panel pages
│   ├── components/  site/ admin/ ui/  reusable building blocks
│   ├── hooks/ services/ types/ lib/ styles/ public/
│   └── next.config.ts                 image hosts + /api forwarding
└── backend/                           NestJS API — /api/...
    ├── src/  auth/ admin/ appointments/ services/ customers/ gallery/ prisma/ common/ health/
    ├── prisma/schema.prisma           database design
    └── prisma.config.ts               Prisma settings
```

## Quick start

```powershell
# 1. Install (once)
cd frontend
npm install
cd ..\backend
npm install
cd ..

# 2. Create your private settings files (once)
copy frontend\.env.example frontend\.env.local
copy backend\.env.example backend\.env

# 3. Run — terminal 1
cd backend
npm run start:dev        # http://localhost:3002/api/health

# 3. Run — terminal 2
cd frontend
npm run dev              # http://localhost:3000
```

## Documentation

- [docs/setup.md](docs/setup.md) — installing and running, step by step
- [docs/architecture.md](docs/architecture.md) — how the parts connect, and what every folder is for
- [docs/environment-variables.md](docs/environment-variables.md) — every setting explained
- [docs/api.md](docs/api.md) — every API endpoint, response format and security rule

## Security notes

- Real `.env` files are never committed (see `.gitignore`); only `.env.example` templates are.
- No passwords, API keys or database addresses are stored in the code.
- Admin passwords will be stored only as Argon2 hashes.

## Status

| Phase | Description | Status |
| --- | --- | --- |
| 1 | Inspection & plan | ✅ |
| 2 | Project setup | ✅ |
| 3 | Frontend migration | ✅ |
| 4 | Backend (NestJS API) | ✅ |
| 5 | Database (Neon + Prisma migrations) | ✅ |
| 6 | Admin panel | ✅ |
| 7 | Public API integration | ✅ |
| 8 | Testing | — |
| 9 | Deployment | — |
