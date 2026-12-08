# HireFlow

Recruitment management SaaS connecting recruiters and candidates.

| Part | Stack |
| --- | --- |
| `frontend/` | Next.js (App Router, React, TypeScript) |
| `backend/` | NestJS, TypeORM, JWT auth |
| Database | PostgreSQL |
| Email | SMTP via Nodemailer (Mailpit in development) |

## Features

- **Companies & accounts** — a company signs up with its first **admin**; admins add **recruiters** and other admins. **Candidates** sign up on their own.
- **Job listings** — staff create, edit, close and reopen jobs; open jobs appear on the public job board.
- **Applications & CV uploads** — candidates apply with a PDF/DOC/DOCX CV (max 5 MB) and an optional cover letter. One application per job.
- **Pipeline** — `applied → screening → interview → offer → hired / rejected`, shown as a board per job.
- **Interview scheduling** — staff schedule interviews; the application moves to *interview* automatically.
- **Email notifications** — application received (candidate), new application (company staff), stage changed and interview scheduled (candidate).

Every staff endpoint is scoped to the caller's company; candidates only see their own applications.

## Run with Docker

```bash
docker compose up --build
```

- App: http://localhost:3000
- API: http://localhost:4000/api
- Mailpit inbox (every email sent): http://localhost:8025

## Run locally

Start Postgres and Mailpit (or skip Mailpit: with `SMTP_HOST` empty, emails are logged to the console):

```bash
docker compose up -d db mailpit
```

```bash
cd backend && cp .env.example .env && npm install && npm run start:dev
```

```bash
cd frontend && npm install && npm run dev
```

The backend reads its settings from environment variables (see `backend/.env.example`; export them or use your own loader). The frontend proxies `/api/*` to `BACKEND_URL` (default `http://localhost:4000`).

## API

All routes are under `/api`. Send `Authorization: Bearer <token>` except on public routes.

| Method & path | Who | Purpose |
| --- | --- | --- |
| `POST /auth/register` | public | Candidate sign-up |
| `POST /auth/register-company` | public | Company + admin sign-up |
| `POST /auth/login` | public | Returns `{ token, user }` |
| `GET /auth/me` | any | Current user |
| `GET /users`, `POST /users` | admin | List / add company admins and recruiters |
| `GET /jobs`, `GET /jobs/:id` | public | Open jobs / job detail |
| `GET /jobs/company` | staff | All of the company's jobs |
| `POST /jobs`, `PATCH /jobs/:id` | staff | Create / update (incl. `status`) |
| `POST /jobs/:id/applications` | candidate | Apply (multipart: `cv`, `coverLetter`) |
| `GET /jobs/:id/applications` | staff | Applications for a job |
| `GET /applications/mine` | candidate | Own applications with interviews |
| `PATCH /applications/:id/stage` | staff | Move in the pipeline |
| `GET /applications/:id/cv` | staff / owner | Download the CV |
| `POST /applications/:id/interviews` | staff | Schedule an interview |
| `GET /interviews` | any | Upcoming interviews (company's or own) |

## Notes

- The schema is created with TypeORM `synchronize` for now; add migrations and set `DB_SYNC=false` before production.
- CVs are stored on disk (`UPLOAD_DIR`, a Docker volume in Compose).
