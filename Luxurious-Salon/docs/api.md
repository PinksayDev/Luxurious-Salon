# API reference

All addresses start with `/api`. The API is part of the website itself (route handlers in
`frontend/app/api/`), so locally it runs at `http://localhost:3000/api`, and in production at your
website's address. There is no separate backend.

**Photo uploads:** the admin panel first asks `POST /api/admin/uploads/signature` with `{ "purpose": "services" | "gallery" }`,
uploads the photo straight to Cloudinary using the returned signature, and then sends the returned
`public_id` to the photo endpoints below as `{ "publicId": "..." }` (JSON, not a file upload).

## Response format

Every response has the same shape:

```json
{ "success": true, "data": { ... } }
```

```json
{
  "success": false,
  "error": {
    "statusCode": 400,
    "message": "Please check the highlighted fields.",
    "details": { "phone": ["Please enter a valid phone number."] }
  }
}
```

| Code | Meaning |
|---|---|
| 200 / 201 | OK / created |
| 400 | Something in the request is invalid — see `details` for each field |
| 401 | Not logged in, or the login has expired |
| 403 | Logged in, but not allowed (wrong role, or missing/invalid CSRF token) |
| 404 | Not found |
| 409 | Not possible right now (e.g. a completed appointment can't be cancelled) |
| 413 | Uploaded file is larger than 5 MB |
| 429 | Too many requests — wait and try again |
| 503 | Temporarily unavailable (database asleep, or photo uploads not set up) |

## Public endpoints (no login)

| Method | Address | Purpose |
|---|---|---|
| GET | `/api/health` | Is the server running? |
| GET | `/api/services` | Active services, in display order (no prices) |
| GET | `/api/gallery` | Visible gallery photos, in display order |
| POST | `/api/appointments` | Booking request from the website form — **max 5 per 10 minutes per visitor** |

`POST /api/appointments` body:

```json
{
  "name": "Priya Sharma",
  "phone": "+91 98765 43210",
  "email": "priya@example.com",
  "serviceId": "<id from GET /api/services>",
  "date": "2026-12-05",
  "time": "Morning (10am – 12pm)",
  "notes": "First visit"
}
```

`email` and `notes` are optional. `time` must be one of the four slots shown on the form. The date
must be between today (salon time zone) and 180 days ahead. Every new booking is **PENDING** — the
salon confirms it; nothing is confirmed automatically.

## Admin login

| Method | Address | Purpose |
|---|---|---|
| GET | `/api/auth/setup-status` | `{ available }` — whether the one-time first-admin setup remains open |
| POST | `/api/auth/setup` | `{ name, email, password }` — create the first OWNER account only; later attempts are rejected |
| POST | `/api/auth/login` | `{ email, password }` → sets the login cookie, returns `{ admin, csrfToken }`. Max 10 tries per 15 min per visitor; 5 wrong passwords lock that email for 15 min |
| GET | `/api/auth/me` | Who is logged in → `{ admin, csrfToken }` |
| POST | `/api/auth/logout` | Log out this device |
| POST | `/api/auth/logout-all` | Log out every device |
| PATCH | `/api/auth/password` | `{ currentPassword, newPassword }` — min 12 characters, letters and numbers; signs out other devices |

### How admin security works
- Initial setup uses a database transaction lock so concurrent requests cannot create multiple first administrators. It is not a general registration endpoint.
- The login cookie is `HttpOnly` (page scripts can't read it), `SameSite=Strict` (never sent by
  other websites) and `Secure` in production (HTTPS only). Only a hash of it is stored in the database.
- Every admin **change** (POST / PATCH / DELETE) must include the header `X-CSRF-Token` with the
  `csrfToken` from login or `/auth/me`. Without it the request is refused (403).
- Roles: `OWNER` can do everything; `STAFF` can do everything except **delete** services and photos.

## Admin endpoints (login required)

| Method | Address | Purpose |
|---|---|---|
| GET | `/api/admin/dashboard` | Counts by status, customers, services, recent requests, 8-week chart |
| GET | `/api/admin/appointments` | List — `?q=` search (name, phone, email, service), `&status=PENDING`, `&from=&to=` (dates), `&sort=newest\|oldest\|upcoming`, `&page=&pageSize=` |
| GET | `/api/admin/appointments/:id` | Details incl. customer contact |
| PATCH | `/api/admin/appointments/:id/status` | `{ status, adminNote? }` — Pending → Confirmed/Cancelled; Confirmed → Completed/Cancelled; Cancelled → Pending (reopen); Completed is final |
| PATCH | `/api/admin/appointments/:id` | `{ adminNote }` — private note |
| GET | `/api/admin/customers` | List — `?q=` search (name, phone, email), `&page=&pageSize=` |
| GET | `/api/admin/customers/:id` | Contact details + full appointment history |
| GET | `/api/admin/services` | All services (incl. inactive, with prices) |
| GET | `/api/admin/services/:id` | One service |
| POST | `/api/admin/services` | Add: `{ name, category, description, price?, durationMinutes?, imageUrl?, imageAlt?, isActive?, sortOrder? }` |
| PATCH | `/api/admin/services/:id` | Edit any field; `null` clears price / duration / image; `isActive: false` hides it from the website |
| POST | `/api/admin/uploads/signature` | `{ purpose }` → signed upload permission for Cloudinary (see above) |
| POST | `/api/admin/services/:id/image` | Attach a photo: `{ publicId }` (JPEG/PNG/WebP, max 5 MB) |
| DELETE | `/api/admin/services/:id` | Delete (OWNER only). Past appointments keep the service name |
| GET | `/api/admin/gallery` | All photos (incl. hidden) |
| POST | `/api/admin/gallery` | Save a photo: `{ publicId, title, altText, description?, isVisible?, sortOrder? }` |
| PATCH | `/api/admin/gallery/:id` | Edit title / description / alt text / visibility / order |
| POST | `/api/admin/gallery/:id/image` | Replace the photo file: `{ publicId }` |
| DELETE | `/api/admin/gallery/:id` | Delete (OWNER only) — also removed from Cloudinary |
