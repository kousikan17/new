# CTUG Association — Official Website

The official website for **CTUG Association**, the technical student association of **CTUG Institute of Technology**. The system has two completely separate surfaces:

1. A **public website** (React) that anyone can browse.
2. A **private admin portal** — a full content-management system — reachable only through a secret, environment-configured URL, protected by server-verified session authentication.

There is **no database to run**. A minimal Express server sits between React and the existing **Google Apps Script Web App**, which reads/writes a **single Google Spreadsheet** and stores images in **Google Drive**. Express holds no data of its own — it's a thin, stateless proxy.

---

## 1. Architecture

```
        React + Vite (static)
                 |
     +-----------+-----------+
     |                       |
PUBLIC WEBSITE           ADMIN PORTAL (CMS)
     |                       |
     +-----------+-----------+
                 |
     Minimal Node.js + Express API
        (backend/ — no database)
                 |
      Google Apps Script Web App
        (action-based JSON API)
                 |
      +----------+----------+
      |                     |
ONE Google Spreadsheet   Google Drive
      |                  (CTUG/Events, CTUG/Team,
Events, Team,             CTUG/Activities,
Activities,                CTUG/Achievements,
Achievements, Gallery,     CTUG/Gallery)
Pages, ContactMessages,
Registrations, Admins
```

**Why an Express layer at all, if Apps Script is already a JSON API?** Two things Apps Script can't do cleanly from a browser: accept `multipart/form-data` file uploads, and avoid the CORS-preflight/redirect quirks of calling it directly from arbitrary origins. Express (native `fetch`, not axios — see section 9) absorbs both problems and gives a normal REST surface (`/api/events`, `/api/uploads`, ...) to the frontend.

Apps Script — and only Apps Script — still holds every real secret (`SPREADSHEET_ID`, `ADMIN_TOKEN_SECRET`) and remains the single source of truth for who's an admin. Express never re-implements auth; it just forwards a bearer token and lets Apps Script accept or reject it.

---

## 2. Technology Stack

**Frontend:** React 18, Vite, Tailwind CSS, React Router, Framer Motion, Lucide React, Axios

**Backend:** Node.js + Express (`backend/`) — `cors`, `helmet`, `express-rate-limit`, `dotenv`, `multer` (multipart uploads), and native `fetch` for all outbound Apps Script calls. No ORM, no database driver, no Docker requirement.

**Server-side data API:** Google Apps Script (`apps-script/Code.gs`)

**Database:** One Google Spreadsheet, multiple tabs. **File storage:** Google Drive, one folder per content type.

**Deployment:** The frontend is static (Netlify/Vercel/Cloudflare Pages/etc.); the backend is a plain Node process (any host that runs `node`, no Docker required, though a Dockerfile can be added if you want one).

---

## 3. Folder Structure

```
ctug/
├── .env.example
├── README.md
├── apps-script/
│   └── Code.gs                  # Sheets/Drive API — the data layer
├── backend/                      # Minimal Express proxy (NOT a database)
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.js
│       ├── app.js
│       ├── lib/appsScript.js     # native-fetch client for the Apps Script Web App
│       ├── middleware/{auth,asyncHandler}.js
│       └── routes/{events,team,activities,achievements,gallery,pages,uploads,contact,registrations,auth,dashboard}.js
└── frontend/
    ├── package.json
    ├── index.html
    └── src/
        ├── main.jsx / App.jsx
        ├── services/api.js       # All backend communication lives here
        ├── context/{AuthContext,ToastContext}.jsx
        ├── layouts/{PublicLayout,ProtectedRoute}.jsx
        ├── components/public/*   # Navbar, Footer, EventCard, etc.
        ├── components/admin/*    # AdminLayout, DataTable, ImageUploadField, etc.
        └── pages/{public,admin}/*   # includes admin/PagesManage.jsx (website content CMS)
```

---

## 4. Environment Setup

Two separate `.env` files:

**`frontend/.env`** (copy from `frontend/.env.example`):

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | The local/deployed Express backend's base URL, e.g. `http://localhost:5050/api` |
| `VITE_ADMIN_PATH` | The private admin route, e.g. `/secure-admin-portal-x7k9` — **never** `/admin` |

**`backend/.env`** (copy from `backend/.env.example`):

| Variable | Purpose |
|---|---|
| `PORT` | Local port for Express (default `5050`) |
| `APPS_SCRIPT_URL` | Your deployed Apps Script Web App URL (ends in `/exec`) |
| `CORS_ORIGIN` | Origin(s) allowed to call the API — the Vite dev server URL in local dev |

Real secrets (`SPREADSHEET_ID`, `ADMIN_TOKEN_SECRET`) are never in either `.env` file — they live only in the Apps Script's **Script Properties** (see section 6).

---

## 5. Running Locally (no Docker)

```bash
# Terminal 1 — backend
cd backend
npm install
cp .env.example .env    # fill in APPS_SCRIPT_URL
npm run dev              # http://localhost:5050

# Terminal 2 — frontend
cd frontend
npm install
cp .env.example .env
npm run dev               # http://localhost:5173
```

No database, no Docker, no containers — two plain Node processes.

---

## 6. Google Apps Script Setup (the data layer)

### One-time setup

1. **Create a Google Sheet** — this is your one and only spreadsheet database. Note its ID from the URL:
   `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`

2. In the Sheet, open **Extensions → Apps Script**.

3. Delete the default boilerplate and paste in the full contents of [`apps-script/Code.gs`](apps-script/Code.gs) from this repo.

4. In the Apps Script editor: **Project Settings → Script Properties** → add:
   - `SPREADSHEET_ID` = the ID from step 1
   - `ADMIN_TOKEN_SECRET` = a long random string (generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) — used to sign admin session tokens

5. **Deploy → New deployment** → type **Web app** → Execute as **Me** → Who has access **Anyone** → Deploy, and authorize the requested permissions (this now includes **Google Drive** access, used for image uploads — you'll be prompted for this scope on first deploy/redeploy after pulling this version of the code).

6. Copy the deployment URL (ends in `/exec`) into `backend/.env`'s `APPS_SCRIPT_URL`.

7. **Bootstrap the first admin.** The Admins tab starts empty, so a normal login can't work yet. With the backend running, POST once:
   ```bash
   curl -X POST http://localhost:5050/api/auth/create-initial-admin \
     -H "Content-Type: application/json" \
     -d '{"email":"you@example.com","password":"a-strong-password","name":"Your Name"}'
   ```
   This action only works while the Admins sheet is empty — it can't be used to create additional admins later. To add more admins afterward, add a row directly in the Admins sheet with a hash generated by running `makePasswordHash_("thePassword")` from the Apps Script editor's console.

8. Log in at `<your-site>/<VITE_ADMIN_PATH>/login` and use the Admin Portal to manage Events, Team, Activities, Achievements, Gallery, and Website Content — no code changes or frontend rebuilds needed for content.

### Updating the script later

If you ever change `Code.gs`, redeploy as a **new version of the same deployment** (Deploy → Manage deployments → edit → New version), not a brand-new deployment — this keeps your `/exec` URL (and therefore `backend/.env`'s `APPS_SCRIPT_URL`) unchanged.

### Sheet structure (all tabs are auto-created / auto-extended on first use)

Schema changes are additive and safe: if a tab already has data and the code adds new trailing columns, existing rows and sheets are preserved in place — nothing is renamed or recreated unless the existing header is genuinely incompatible with the new one.

| Tab | Columns |
|---|---|
| **Events** | id, title, slug, description, shortDescription, date, time, venue, category, imageUrl, registrationEnabled, featured, status, rules, coordinators, createdAt, updatedAt, displayOrder |
| **Team** | id, name, position, department, year, imageUrl, bio, linkedin, instagram, github, displayOrder, active, createdAt, updatedAt |
| **Activities** | id, title, description, imageUrl, category, icon, displayOrder, active, createdAt, updatedAt, date |
| **Achievements** | id, title, description, year, imageUrl, category, featured, displayOrder, active, createdAt, updatedAt, date, award, position, team |
| **Gallery** | id, title, imageUrl, description, category, eventId, displayOrder, active, createdAt |
| **Pages** | id, title, subtitle, description, imageUrl, buttonText, buttonUrl, active, displayOrder, updatedAt — one row per section (`home`, `about`, `contact`, `events`, `activities`, `team`, `achievements`, `gallery`) |
| **ContactMessages** | id, name, email, phone, subject, message, isRead, createdAt |
| **Registrations** | Registration ID, Name, Email, Phone, Department, Year, Event ID, Event Name, Registration Date |
| **Admins** | email, passwordHash, name, role, active, createdAt |

**Registrations for every event live in this one tab** — never a separate tab or spreadsheet per event. The Event ID column is what ties a registration back to its event.

The event **time** field is plain text ("10:00 AM") — `Code.gs` explicitly forces that column to plain-text format before every write, because Google Sheets otherwise auto-detects and silently corrupts strings that look like times.

**Events' `status` field (`draft`/`published`) *is* its active/inactive flag** — there's no separate boolean, and the admin UI's Publish/Unpublish action is that content type's Activate/Deactivate control. Every other content type (Team, Activities, Achievements, Gallery, Pages) uses an explicit `active` boolean instead, with its own Activate/Deactivate toggle in the admin UI.

### Image storage (Google Drive)

Uploaded images are stored under one **`CTUG`** root folder in the Drive belonging to whoever the Web App executes as, in a subfolder per content type: `CTUG/Events`, `CTUG/Team`, `CTUG/Activities`, `CTUG/Achievements`, `CTUG/Gallery`. Folders are created automatically on first upload. Files are shared "Anyone with the link — Viewer" so their returned URL works directly in an `<img src>`. Admins can still paste an external URL instead of uploading, if preferred.

---

## 7. Registration Flow

```
Student → React → Express (/api/registrations) → Apps Script → Registrations tab
```

- Registration IDs: `REG-YYYY-NNNNN`, sequential per year, generated under a script lock so concurrent submissions can't collide.
- Duplicate protection: the same email registering twice for the **same** Event ID is rejected with "You are already registered for this event." Registering for a *different* event with the same email is allowed.
- Express calls Apps Script using Node's native `fetch`, deliberately not axios — axios-based Node clients have been verified (empirically, against this exact deployment) to mis-handle the 302 redirect Apps Script issues after a POST, reading back the wrong response. Native `fetch` and real browsers both follow that redirect correctly.
- The request to Apps Script is sent as `Content-Type: text/plain` specifically to avoid a CORS preflight, since Apps Script Web Apps don't implement `OPTIONS`.

---

## 8. Admin Portal & Security Model

- The admin route is **not** `/admin` and is never linked, rendered, or referenced anywhere on the public site (navbar, footer, page source). It's whatever you set `VITE_ADMIN_PATH` to.
- The hidden URL is **not** the security boundary. Every admin action is authenticated server-side, by Apps Script — Express never makes an authorization decision itself:
  - Login validates email + password against the Admins sheet. Passwords are stored as `salt$sha256(salt:password)` — Apps Script has no bcrypt, so this is the practical equivalent (a salted one-way digest); never stored or returned in plain text.
  - A successful login returns a signed, expiring session token (HMAC-SHA256, 8-hour expiry) generated with `ADMIN_TOKEN_SECRET`, which never leaves the Apps Script environment — Express only ever sees and forwards the opaque token, never the secret that signs it.
  - Every admin action calls `requireAdmin_()` inside Apps Script, which verifies the token's signature and expiry, then re-checks the admin is still `active` in the sheet — so deactivating an admin revokes their session on their very next request.
  - Express's own auth middleware (`backend/src/middleware/auth.js`) only fails fast when a token is completely missing, saving a round trip; it never validates the token itself, since it holds no secret to validate it against.
  - A request to any admin action without a valid token is rejected with `{success:false}` — verified directly against the running backend, not assumed from reading the code.
- Admin pages set `<meta name="robots" content="noindex, nofollow">`.

---

## 9. Dynamic Content — the "no rebuild needed" guarantee

Every content type the admin manages — Events, Team, Activities, Achievements, Gallery, and now **Website Content** (Pages) — is read by the public React pages at runtime via the Express API, never hardcoded. Concretely:

- **Add/Edit/Upload**: saved to the Google Sheet (and Drive, for images) through Express/Apps Script; the next page load (or the current one, on re-fetch) reflects it.
- **Activate/Deactivate**: public `GET` endpoints only return `active` (or, for Events, `status: "published"`) rows by default; admin `GET` endpoints (sent with a bearer token) return everything, including inactive/draft items, for the management tables.
- **Delete**: a hard delete from the sheet; the row disappears from both admin and public views immediately.
- **Website Content (Pages)**: the admin's new "Website Content" section lets you edit the Home hero, and the About/Contact page intros, without touching React source — `Home.jsx`, `About.jsx`, and `Contact.jsx` fetch this at runtime and fall back to their original built-in copy if a section has never been edited or the Pages CMS isn't deployed yet.

None of this requires a React code change or a `npm run build` — only a page refresh.

---

## 10. Image Upload Flow

```
Admin picks a file → React (FormData) → Express (multer, in-memory)
  → base64-encoded → Apps Script (uploadImage action) → Google Drive
  → public URL returned → stored as imageUrl in the relevant Sheet row
```

- Validated twice: once in the browser (`ImageUploadField.jsx`) and again server-side in `Code.gs`'s `uploadImage_()`, since client-side checks are only a UX convenience.
- Allowed types: JPG, JPEG, PNG, WEBP. Max size: 5MB.
- The admin can also switch to "Paste URL" mode per field to use an external image host instead — both paths end up as a plain URL string in the Sheet.

---

## 11. Security Checklist

- [x] Every admin write action requires a valid, signed, server-verified (Apps Script-verified) session token
- [x] Express never holds `ADMIN_TOKEN_SECRET` — it forwards tokens, never validates or issues them
- [x] Passwords are salted and hashed, never stored or returned in plain text
- [x] No secrets (`ADMIN_TOKEN_SECRET`, `SPREADSHEET_ID`, `APPS_SCRIPT_URL`) in the frontend bundle — verified by grepping the production build
- [x] Admin route path fully configurable via `VITE_ADMIN_PATH`, never hardcoded to `/admin`
- [x] `/admin` reveals nothing; unauthenticated access to the real admin path redirects to login
- [x] Registration data lives only in the Registrations tab — never duplicated per event, never in any other store
- [x] Bootstrap-only admin creation (`createInitialAdmin`) self-disables once any admin exists
- [x] Uploaded file type and size are validated both client-side and server-side
- [x] Express applies `helmet`, CORS restricted to a configured origin, and a rate limiter on `/api/*`

---

## 12. What Was Verified (manual QA, actually performed)

- Backend proxy confirmed live against the real deployed Apps Script Web App for: admin login, dashboard stats, and every public content read (Events, Team, Activities, Achievements, Gallery) — using Node's native `fetch`, not axios.
- Real-browser (Playwright) run: public homepage renders, no "admin" text/link anywhere on the public site, admin login reaches the Dashboard, Events management page loads and the create-event form (including the image upload control) submits without a client-side crash, zero browser console errors.
- Production build (`npm run build`) completes cleanly with no secrets in the output bundle.
- **Not yet verifiable end-to-end**: the Pages (Website Content) CMS, image upload landing in Google Drive, and the new active/inactive dashboard stat breakdown all require the updated `apps-script/Code.gs` to be redeployed as a new version of the existing Apps Script Web App deployment — see section 6. Until that redeploy happens, those specific admin actions correctly return `{success:false, message:"Unknown action."}` from the still-running previous version; every other action (events/team/activities/achievements/gallery/registration/contact/auth) is confirmed working through the new Express layer against the current live deployment.

---

## 13. Deployment

**Backend** (`backend/`): deploy as a plain Node process anywhere that runs `node` (Render, Railway, a VPS, etc.) — `npm install && npm start`. Set `APPS_SCRIPT_URL` and `CORS_ORIGIN` (your deployed frontend's origin) as environment variables. No Docker required, though nothing here prevents containerizing it if you prefer.

**Frontend** (`frontend/`):
```bash
cd frontend
npm install
npm run build
```
Deploy the resulting `dist/` folder to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, etc.). Set `VITE_API_URL` (your deployed backend's URL) and `VITE_ADMIN_PATH` as build-time environment variables.

Rotate `VITE_ADMIN_PATH` periodically and after any suspected exposure; rebuild and redeploy the frontend after changing it.
