# Ayush Technologies — Training & Internship Platform

Full-stack IT Training & Internship website with a single-page public showcase, course enquiry & internship application workflows (with resume upload + email delivery), a separate Student Learning Management System (LMS) portal, and a complete Admin Panel.

**Brand Identity:** Ayush Technologies, BDA Market Complex, Block-A, Baramunda, Bhubaneswar, Odisha 751003  
**Palette:** Strictly Light Sky Blue (`#0EA5E9` / `#38BDF8` / `#E0F2FE`), White (`#FFFFFF`), and Black (`#0A0A0A`)  
**Strictly Excluded:** No Projects section, no Placements section or placement stats/testimonials, and **no online payment / checkout / transaction functionality**.

---

## Architecture

```
ayush intern project/
├── client/                  # React 18 + Vite + Tailwind CSS + Framer Motion + Recharts
│   ├── public/images/       # Official logo & curated local editorial imagery
│   └── src/
│       ├── components/      # Navbar, Footer, FloatingActions, 7 sections, modals, LMS/Admin layouts
│       └── pages/           # HomePage (single scroll), Login, Register, Student LMS, Admin Panel
├── server/                  # Node.js + Express REST API + Multer + Nodemailer + JWT + bcryptjs
│   ├── .env.example         # Environment variable template (NO hardcoded credentials)
│   ├── src/
│   │   ├── config/          # env.js, mailer.js
│   │   ├── db/              # schema.sql (Hostinger MySQL), initDb.js, mysqlAdapter.js, localStore.js
│   │   ├── middleware/      # JWT auth/role guard, Multer secure uploads, Zod validation, errorHandler
│   │   └── routes/          # public.js, auth.js, student.js, admin.js
│   └── uploads/             # Protected resumes/ and resources/ (never exposed publicly)
└── scripts/dev.js           # Runs backend + frontend together in development
```

---

## Environment Configuration (Required for Production)

Copy `server/.env.example` to `server/.env` and fill in your credentials. **Never commit `server/.env` to Git.**

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | `development` locally, `production` on Hostinger |
| `PORT` | API/server port (`5000` default) |
| `CLIENT_ORIGIN` | Allowed frontend origin (e.g., `https://ayushtechnologies.in`) |
| `JWT_SECRET` | Strong random secret (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL` | **Hostinger MySQL** connection details |
| `COMPANY_EMAIL` | Official inbox receiving enquiries & internship applications (`hr@ayushtechnologies.in`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Hostinger Email / SMTP credentials for automated email delivery |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NAME` | Initial Admin account created by `npm run db:init` |
| `SEED_STUDENT_EMAIL`, `SEED_STUDENT_PASSWORD`, `SEED_STUDENT_NAME` | Optional demo student account created by `npm run db:init` |

> **Local Preview Mode:** When `NODE_ENV=development` and `DB_HOST` is left blank in `server/.env`, the server automatically starts in **local-preview mode** backed by `server/data/preview-db.json` (gitignored) and logs freshly generated dev credentials to the console on first run. In `NODE_ENV=production`, Hostinger MySQL credentials (`DB_HOST`, `DB_USER`, `DB_NAME`) and `JWT_SECRET` are strictly enforced and the server refuses to start without them.

---

## Local Development

```bash
# 1. Install dependencies
npm run install:all

# 2. (Optional) Copy env template and configure Hostinger MySQL + SMTP
cp server/.env.example server/.env

# 3. Start backend (http://localhost:5000) + frontend (http://localhost:5173)
npm run dev
```

Or run the production build locally via a single Express server (serves React SPA + `/api` with fallback):

```bash
npm run build
npm start
```

---

## Hostinger MySQL Setup & Deployment Guide

### 1. Create MySQL Database on Hostinger (hPanel)
1. Open **hPanel → Databases → Management**.
2. Create a new MySQL database, username, and strong password.
3. Note the **Database Name**, **Username**, **Password**, and **MySQL Host** (usually `localhost` if Node runs on the same Hostinger server, or the remote MySQL host/IP shown in hPanel if connecting externally).
4. Put these exact values into `server/.env`.

### 2. Initialize Tables & Seed Data
Option A (recommended — automatically creates bcrypt-hashed Admin login from `server/.env`):
```bash
npm run db:init
```
Option B (manual SQL import):
1. Open **phpMyAdmin** on Hostinger and import `server/src/db/schema.sql`.
2. Then run `npm run db:init` from SSH to seed courses, internships, subjects, modules, lessons, assignments, and your Admin account idempotently.

### 3. Deploy the Application (Hostinger Node.js Web App / VPS)
1. Upload the project (excluding `node_modules/`, `server/.env`, `server/data/`).
2. Run on server:
   ```bash
   npm run install:all
   npm run build
   ```
3. Configure environment variables (`NODE_ENV=production`, `PORT`, `JWT_SECRET`, `DB_*`, `SMTP_*`, `COMPANY_EMAIL`) in Hostinger's Node.js environment panel or `server/.env`.
4. Start command: `npm start` (executes `node src/index.js` inside `server/`).
   - Express automatically serves `client/dist` and handles **SPA fallback** (`app.get('*')`) so direct visits to `/login`, `/register`, `/student/...`, and `/admin/...` never return HTTP 404.
5. Make sure `server/uploads/resumes/` and `server/uploads/resources/` are writable by the Node process. Both folders are protected behind authenticated API routes — resumes are only downloadable by **Admin**, and learning resources only by authenticated **Students/Admin**.

### 4. Hostinger Email (SMTP) Setup
1. In **hPanel → Emails**, verify your mailbox (e.g. `hr@ayushtechnologies.in`).
2. Set in `server/.env`:
   ```env
   COMPANY_EMAIL=hr@ayushtechnologies.in
   SMTP_HOST=smtp.hostinger.com
   SMTP_PORT=465
   SMTP_SECURE=true
   SMTP_USER=hr@ayushtechnologies.in
   SMTP_PASSWORD=<your mailbox password>
   SMTP_FROM="Ayush Technologies <hr@ayushtechnologies.in>"
   ```
3. Course enquiries, general contact enquiries, callback requests, and internship applications (with the uploaded resume attached) will be saved to MySQL **and** delivered straight to `COMPANY_EMAIL`.

---

## Key Features Checklist

- **Public Single-Page Website (`/`):** Navbar (transparent frosted → solid white on scroll + mega-menu + mobile drawer), Hero (editorial photography + sky-blue accents + approved achievements), About (company, mission/vision, leadership/trainers, infrastructure), Training Programs (mode toggle, category sidebar, syllabus modal, Select Course enquiry modal), Internship Programs (domains, skills, eligibility, Apply Now modal with resume upload), Why Choose Us (flood-fill hover cards + 50/50 split rows), How It Works (4-step flow + FAQ accordion), Contact / Enquiry (Baramunda address, phone, WhatsApp, Google Maps, live form), Footer + Floating Callback/WhatsApp pills.
- **Separate Authentication (`/login`, `/register`):** bcrypt password hashing, JWT in `httpOnly` cookie + Bearer header, role-based access (`student` / `admin`), rate limiting.
- **Student LMS Portal (`/student`):** Dashboard with KPIs, enrolled courses, Recharts weekly practice bar chart, subject-wise workspaces (`Web Development`, `Data Structures & Algorithms`, `Database Management`), module tree with completion toggles, code blocks with Copy button, practice prompts, personal lesson notes, downloadable resources, daily & weekly targets, assignment submissions, learning history, and profile/password settings.
- **Admin Panel (`/admin`):** Overview KPIs, Course CRUD (with syllabus & fee display text), Internship CRUD, Enquiries tracking, Internship Applications with secure resume download, Student account creation/credential assignment/password reset/enrollment & live progress monitoring, LMS Content Manager (Subjects, Modules, Lessons, Assignments, Notes/File uploads), and editable Site Settings.
