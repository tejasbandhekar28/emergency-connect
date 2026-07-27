# 🚨 Emergency Connect

> **"One Click Can Save a Life."**

A production-quality full-stack web application that lets users notify their family and
emergency contacts — with their **live GPS location** — in a single click, while instantly
showing the nearest hospitals on an OpenStreetMap map.

Built entirely with **free, open-source technology**.

---

## 💡 The Story

> My father had a heart attack while he was at school. Luckily, his colleagues immediately
> took him to the hospital. This made me realise that not everyone is lucky enough to have
> people nearby during an emergency. **In medical emergencies, every second matters.**

---

## ✨ Features

| Area | Highlights |
|---|---|
| 🆘 One-Click SOS | Giant red button → GPS captured → alert saved → contacts emailed → hospitals shown, all within seconds |
| 📍 Live Location | Browser Geolocation + OpenStreetMap link in every alert email |
| 🏥 Nearby Hospitals | Leaflet map + Overpass API (OpenStreetMap), distance-sorted, one-tap directions |
| 👨‍👩‍👧 Emergency Contacts | Full CRUD, max 5 contacts, search |
| 📜 Alert History | Search, status filter, pagination, detail view, delete |
| 👤 Profile | Blood group, address, medical notes, change password |
| ⚙️ Settings | Dark mode, language, notification toggle, logout |
| 🛡️ Admin Panel | Stats dashboard, user management, all alerts, search/filter, CSV export |
| 🔐 Security | JWT, bcrypt (12 rounds), rate limiting, helmet, prepared statements (SQLi-safe), input sanitisation (XSS), CORS whitelist |
| 📱 Responsive | Mobile-first, tablet, desktop, large screens, dark mode |

## 🎨 UI / Animation stack

- **[Lenis](https://github.com/darkroomengineering/lenis)** — buttery smooth scrolling site-wide (`src/lib/SmoothScroll.jsx`)
- **[Animate UI](https://github.com/imskyleen/animate-ui)** (components ported to JSX) — `RippleButton`, `CountingNumber`, `TypingText`
- **[Inspira UI](https://github.com/unovue/inspira-ui)** (components ported from Vue to React) — `AuroraBackground`, `BorderBeam`, `SpotlightCard`, `Particles`
- **Framer Motion** — page transitions, scroll reveals, micro-interactions
- **Tailwind CSS** — red / white / grey professional palette, soft shadows, rounded corners

## 🧰 Technology Stack

**Frontend:** React 18 · Vite · React Router · Axios · React Hook Form · Leaflet · React Leaflet · Tailwind CSS · Framer Motion · Lenis · react-hot-toast

**Backend:** Node.js · Express · JWT · bcrypt · Nodemailer · helmet · express-rate-limit

**Database:** MySQL (mysql2 pool, prepared statements)

**Maps:** OpenStreetMap + Overpass API (no paid APIs anywhere)

## 📁 Folder Structure

```
emergency-connect/
├── frontend/                  # React + Vite app
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── ui/            # Animate UI + Inspira UI ported components
│       │   ├── layout/        # Navbar, Footer, Public & Dashboard shells
│       │   ├── common/        # Icons, Modal, Spinner, Motion, ProtectedRoute
│       │   ├── dashboard/     # EmergencyButton (SOS)
│       │   └── map/           # HospitalMap (Leaflet)
│       ├── pages/             # 12 pages + admin/
│       ├── context/           # AuthContext, ThemeContext
│       ├── services/          # api.js (axios), hospitals.js
│       ├── lib/               # SmoothScroll (Lenis)
│       └── utils/             # helpers, cn
├── backend/                   # Express REST API (MVC)
│   ├── src/
│   │   ├── config/            # db pool, mailer
│   │   ├── controllers/       # auth, user, contact, alert, hospital, admin, contact-us
│   │   ├── routes/            # one router per resource
│   │   ├── middleware/        # auth (JWT), error handling
│   │   └── utils/             # validators / sanitisation
│   └── tests/                 # node:test + supertest (mocked DB/mailer)
├── database/
│   ├── schema.sql             # Full MySQL schema + seeded admin
│   └── seed.sql               # Optional demo data (demo user, contacts, alerts)
└── docs/
    ├── API.md                 # REST API documentation
    ├── DEPLOYMENT.md          # Vercel + Render + Railway guide
    └── screenshots/           # Real captured previews
```

## 🚀 Quick Start (Local)

### 1. Database

```bash
mysql -u root -p < database/schema.sql          # required — schema + admin
mysql -u root -p emergency_connect < database/seed.sql   # optional — demo data
```

This creates the `emergency_connect` database, all 7 tables, and a seeded admin:

- **Admin login:** `admin@emergencyconnect.app` / `Admin@1234` *(change immediately)*
- **Demo user (if seeded):** `demo@emergencyconnect.app` / `Demo@1234`

### 2. Backend

```bash
cd backend
cp .env.example .env    # fill in MySQL + SMTP credentials + JWT secret
npm install
npm run dev             # → http://localhost:5000
```

> **Gmail tip:** use an [App Password](https://myaccount.google.com/apppasswords) for `SMTP_PASS`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev             # → http://localhost:5173  (proxies /api to :5000)
```

## 🔐 Environment Variables

See `backend/.env.example` and `frontend/.env.example` — every variable documented inline.

## 🧪 Testing

**Backend** — Node's built-in test runner + Supertest with a fully mocked DB & mailer (no MySQL/SMTP needed):

```bash
cd backend && npm test        # 22 tests: auth, contacts limit, SOS flow, admin guard, validators
```

**Frontend** — Vitest + React Testing Library:

```bash
cd frontend && npm test       # 11 tests: components, helpers, protected routes
```

## 📖 Documentation

- [API Documentation](docs/API.md)
- [Deployment Guide (Vercel + Render + Railway MySQL)](docs/DEPLOYMENT.md)

## 🖼️ Screenshots

| Home (hero) | Features |
|---|---|
| ![home](docs/screenshots/home-hero.png) | ![features](docs/screenshots/home-features.png) |

| Dashboard (light) | Dashboard (dark) |
|---|---|
| ![dashboard](docs/screenshots/dashboard.png) | ![dashboard dark](docs/screenshots/dashboard-dark.png) |

## 🔮 Future Scope

SMS notification · Voice SOS · WhatsApp alerts · Live ambulance tracking · AI health assistant ·
Offline SOS · Wearable device support · Multi-language · Push notifications · Medicine reminder · Health reports

## ⚠️ Disclaimer

Emergency Connect **complements** — never replaces — calling emergency services.
In India dial **108** (ambulance) or **112** (national emergency) first whenever possible.

## 📄 License

MIT — free and open source.
