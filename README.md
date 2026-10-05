# CTUG Association Website & Admin Portal

Full-stack CTUG Association website using React/Vite, Express, PostgreSQL via Supabase, Supabase Storage, and a JWT-protected admin portal.

## Architecture

Browser → React/Vite → Express API → Supabase PostgreSQL / Storage

The browser never receives the Supabase secret key.

## 1. Create the Supabase project

Create a Supabase project, then open the project's **Connect** dialog or **Settings → API Keys**. Supabase currently recommends a `sb_publishable_...` key for browser code and a `sb_secret_...` key for server code. This project only needs the server-side key because React talks to Express, not directly to Supabase.

## 2. Create the database

In Supabase, open **SQL Editor → New query**.

Run:

1. `backend/schema.sql`
2. `backend/seed.sql`

`seed.sql` creates the development admin:

- Email: `admin@ctugassociation.org`
- Password: `admin123`

The seed updates that account if it already exists, which makes local setup repeatable.

Change the password before production.

## 3. Create Storage

In Supabase, open **Storage → New Bucket** and create:

`ctug-media`

Make the bucket public because the application stores public image URLs in its database.

The Express backend performs uploads/deletes with the server-side Supabase secret key.

## 4. Backend environment

Create `backend/.env`:

```env
PORT=5051
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SECRET_KEY=sb_secret_REPLACE_ME
JWT_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
CORS_ORIGIN=http://localhost:5173
```

For older Supabase projects, `SUPABASE_SERVICE_ROLE_KEY` can be used instead of `SUPABASE_SECRET_KEY`.

Never put either server-side key in a `VITE_*` variable.

## 5. Start backend

```bash
cd backend
npm install
npm run dev
```

Expected:

```text
CTUG backend listening on http://localhost:5051
```

Check:

```text
http://localhost:5051/api/health
```

Expected JSON:

```json
{
  "success": true,
  "message": "CTUG backend is running."
}
```

## 6. Frontend environment

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5051/api
VITE_ADMIN_PATH=/secure-admin-portal-x7k9
```

Start:

```bash
cd frontend
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

Admin login:

```text
http://localhost:5173/secure-admin-portal-x7k9/login
```

## 7. Admin login

Development credentials:

```text
Email:    admin@ctugassociation.org
Password: admin123
```

The login is handled by Express and checks the `admins` table in Supabase using bcrypt.

The frontend does not authenticate against Google Apps Script.

## 8. Important security rules

Never expose:

- `SUPABASE_SECRET_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `JWT_SECRET`

to the browser.

Never use:

```env
VITE_SUPABASE_SECRET_KEY=...
VITE_SUPABASE_SERVICE_ROLE_KEY=...
```

The `VITE_` prefix is for values that can be shipped to the browser.

## 9. Production

Set the same backend variables in your backend hosting provider:

```text
SUPABASE_URL
SUPABASE_SECRET_KEY
JWT_SECRET
CORS_ORIGIN
```

Set frontend build variables:

```text
VITE_API_URL
VITE_ADMIN_PATH
```

Use a strong production admin password and a strong random `JWT_SECRET`.

Run:

```bash
cd frontend
npm run build
```
