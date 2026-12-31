# My Law Firm

Official web platform for **My Law Firm** — a modern, responsive legal services website with a complete online consultation booking system.

## Features

- **Professional client-facing site**: editorial hero, practice areas, attorney profiles, booking walkthrough, client testimonials, FAQs, legal briefing notes, and a contact form.
- **Book a lawyer (4-step wizard)**:
  1. Choose a practice area (or general consultation)
  2. Select a specific lawyer or "first available specialist"
  3. Pick a date & time from live availability, plus video / in-office / phone format
  4. Enter client details and receive instant confirmation with a reference code
- **Real-time scheduling**: weekday 30-minute slots from 09:00–16:00 with a lunch break, firm commitments, and server-side double-booking prevention.
- **Manage booking**: look up by reference + email, download an `.ics` calendar invite, reschedule, or cancel.
- **Admin dashboard** (`#admin` or footer "Admin Portal"):
  - Password-protected staff console with HMAC-signed 12-hour sessions and login throttling.
  - Overview KPIs, upcoming consultations, lawyer workload, and recent enquiries.
  - Searchable/filterable appointment table, monthly firm calendar, and daily agenda.
  - Per-appointment management: reschedule/reassign, cancel/restore, internal staff notes, and `.ics` download.
  - Availability control: block/unblock specific lawyer date+time slots, instantly reflected in client booking.
  - Enquiries inbox with read/unread status, mailto replies, and deletion; CSV appointment export.
- **Contact enquiries**: validated and persisted with an enquiry reference.
- **Persistence**: bookings and enquiries are stored in `data/store.json` (gitignored) with atomic writes.

## Tech stack

React 18 + TypeScript + Vite + Tailwind CSS + Lucide icons, served in production by a small Express API (`server/index.js`). Fonts are self-hosted via Fontsource (Cormorant Garamond & DM Sans).

## Getting started

```bash
npm install
npm run dev       # Vite dev server on :5173, proxying /api to :3000
```

Run the API separately for local development:

```bash
npm start         # Express API on :3000
```

Production build + single-server launch:

```bash
npm run serve     # builds dist/ and starts Express on :3000
```

Set `PORT` to change the server port (default `3000`). The server binds to `0.0.0.0`.

## Deploying to Render

The repo includes `render.yaml` for one-click Blueprint deployment, or configure a **Web Service** manually:

- **Runtime:** Node · **Branch:** `main` · **Plan:** Free
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`

`PORT` is read automatically from the environment. Set `ADMIN_PASSWORD` (and ideally a long random `ADMIN_SECRET`) to protect the admin dashboard at `/#admin`. When `ADMIN_PASSWORD` is unset, the app runs in demo mode with password `admin@my-law-firm` shown on the admin login screen — **always set `ADMIN_PASSWORD` before going live**.

On the free tier the filesystem is ephemeral, so bookings stored in `data/store.json` reset on restart or redeploy. For durable storage, mount a persistent disk and set `DATA_DIR` to its path (or migrate `server/store.js` to a hosted database).

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Service health check |
| GET | `/api/firm` | Firm contact details |
| GET | `/api/practice-areas` | Practice area catalog |
| GET | `/api/lawyers` | Attorney profiles |
| GET | `/api/availability?date=YYYY-MM-DD&lawyerId=&areaId=` | Daily time slots |
| GET | `/api/availability?month=YYYY-MM&lawyerId=&areaId=` | Monthly availability counts |
| POST | `/api/appointments` | Create a consultation booking |
| GET | `/api/appointments/:reference?email=` | Retrieve a booking (email verified) |
| PATCH | `/api/appointments/:reference` | Reschedule or cancel (`action`, `email`, `date`, `time`, `mode`) |
| POST | `/api/contact` | Submit a contact enquiry |

All `/api/admin/*` endpoints (except `/api/admin/config` and `/api/admin/login`) require an `Authorization: Bearer <token>` header issued by `POST /api/admin/login`.

## License

Apache License 2.0 — see [LICENSE](LICENSE).
