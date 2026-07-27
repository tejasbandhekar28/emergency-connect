# Deployment Guide

Stack: **Frontend → Vercel** · **Backend → Render** · **Database → Railway MySQL (or Aiven)**

---

## 1. Database — Railway MySQL

1. Create a project at [railway.app](https://railway.app) → **Add MySQL**.
2. Copy the connection variables (`MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`, `MYSQLDATABASE`).
3. Run the schema against it:

```bash
mysql -h <MYSQLHOST> -P <MYSQLPORT> -u <MYSQLUSER> -p<MYSQLPASSWORD> <MYSQLDATABASE> < database/schema.sql
```

> **Aiven alternative:** create a free MySQL service at aiven.io, download the CA cert if required, and use the same command.

## 2. Backend — Render

1. Push the repo to GitHub.
2. On [render.com](https://render.com): **New → Web Service** → select the repo.
3. Settings:
   - **Root directory:** `backend`
   - **Build command:** `npm install`
   - **Start command:** `npm start`
4. Environment variables (from `backend/.env.example`):

| Key | Value |
|---|---|
| `NODE_ENV` | `production` |
| `CLIENT_URL` | `https://your-app.vercel.app` |
| `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | from Railway |
| `JWT_SECRET` | long random string (`openssl rand -hex 32`) |
| `JWT_EXPIRES_IN` | `7d` |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` / `SMTP_PASS` | Gmail address + **App Password** |
| `MAIL_FROM` | `"Emergency Connect <you@gmail.com>"` |

5. Deploy → note the URL, e.g. `https://emergency-connect-api.onrender.com`.
6. Verify: `curl https://emergency-connect-api.onrender.com/api/health`

> Render free tier sleeps after inactivity — the first request may take ~30 s. Consider a free uptime pinger for an emergency app.

## 3. Frontend — Vercel

1. On [vercel.com](https://vercel.com): **New Project** → import the repo.
2. Settings:
   - **Root directory:** `frontend`
   - **Framework preset:** Vite
3. Environment variable:

| Key | Value |
|---|---|
| `VITE_API_URL` | `https://emergency-connect-api.onrender.com` |

4. Deploy. The included `frontend/vercel.json` rewrites all routes to `index.html` so React Router deep links work.

## 4. Post-deploy checklist

- [ ] Update `CLIENT_URL` on Render to the final Vercel domain (CORS).
- [ ] Log in as the seeded admin (`admin@emergencyconnect.app` / `Admin@1234`) and **change the password immediately**.
- [ ] Register a test user, add a contact with your own email, press SOS and confirm the email arrives.
- [ ] Geolocation requires **HTTPS** — Vercel provides it automatically.
