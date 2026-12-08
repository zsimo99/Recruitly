# HireFlow

**Hiring, beautifully orchestrated.** HireFlow is a recruitment platform that connects companies and candidates. It has a public job board, CV uploads, a drag-and-drop hiring pipeline, interview scheduling and email notifications. A platform admin verifies every company before it can hire.

![HireFlow landing page](docs/screenshots/hero.webp)

<table>
  <tr>
    <td><img src="docs/screenshots/pipeline.webp" alt="Drag-and-drop hiring pipeline"></td>
    <td><img src="docs/screenshots/hired.webp" alt="Candidate drawer celebrating a hire"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/dashboard.webp" alt="Company dashboard with hiring funnel"></td>
    <td><img src="docs/screenshots/features.webp" alt="Animated feature section"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/pending.webp" alt="New company waiting for admin approval"></td>
    <td><img src="docs/screenshots/companies.webp" alt="Admin approving companies"></td>
  </tr>
</table>

![HireFlow on mobile](docs/screenshots/mobile.webp)

## Try it in one command

```bash
docker compose up --build
```

Open http://localhost:3000. The database starts with sample companies, jobs, candidates, applications and interviews. On the sign-in page you can log in to any of these accounts with one click:

| Role | Email | Password |
| --- | --- | --- |
| Company owner (Nebula Labs) | `company@hireflow.example` | `demo1234` |
| Recruiter (Nebula Labs) | `recruiter@hireflow.example` | `demo1234` |
| Candidate | `candidate@hireflow.example` | `demo1234` |
| Platform admin | `admin@hireflow.example` | `demo1234` |

- Mailpit inbox, with every email the app sends: http://localhost:8025
- API: http://localhost:4000/api
- The platform admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` is always created. The defaults are `admin@hireflow.local` / `admin12345`.
- To start over with fresh demo data, run `docker compose down -v`, then `docker compose up --build`.
- To install without demo data, run `DEMO_MODE=false docker compose up --build`.

## Features

- **Register as a user or a company.** A *user* (candidate) looks for jobs. A *company* account is a user who owns a company.
- **Company approval.** New companies start as **pending**. Until the platform **admin** approves them, they can't post jobs, add recruiters or see candidates. The admin gets an email about each new company. The owner gets an email when the company is approved or rejected. Jobs from rejected companies are removed from the board.
- **Teams.** An approved company can add **recruiter** accounts.
- **Job listings.** Staff create, edit, close and reopen jobs. Open jobs appear on the public job board, which has search and remote/on-site filters.
- **Applications and CV uploads.** Candidates apply with a PDF, DOC or DOCX CV (up to 5 MB) and an optional cover letter. A candidate can apply to each job once.
- **Pipeline.** Applications move through `applied → screening → interview → offer → hired / rejected` on a board for each job.
- **Interview scheduling.** Staff schedule interviews from the candidate drawer, and the application moves to *interview* automatically.
- **Email notifications.** Candidates get emails when their application is received, when their stage changes and when an interview is scheduled. Company staff get an email for each new application.

The roles are `admin` (platform), `company` (company owner), `recruiter` (company staff) and `candidate`. "Staff" below means company or recruiter, and staff access works only once the company is approved. Every staff endpoint is scoped to the caller's company, and candidates only see their own applications.

## Design and UX

The UI uses a hand-built design system: custom CSS, no UI kit.

- **Landing page.** The headline reveals word by word over an aurora background. A live 3D product preview tilts with the pointer and straightens as you scroll, and its candidate cards move through the pipeline by themselves. Below it are a tech-stack marquee and a features grid with animated mini-illustrations.
- **Kanban pipeline.** Cards drag between stages with shared-layout animations. Moves update the screen immediately and roll back if the server rejects them. Rejecting a candidate asks for confirmation first. Hiring someone launches confetti.
- **Candidate drawer.** Download the CV, email the candidate, change the stage, schedule an interview and read the cover letter, all without leaving the board.
- **Pending approval.** A company waiting for approval sees a status timeline, and the page checks in the background. When an admin approves the company, the dashboard unlocks itself with a celebration, without a reload.
- **Feedback.** Toasts confirm every action, and empty states, loading skeletons and page transitions are animated.
- **Accessibility.** Pipeline cards open with Enter and can be moved from the drawer, so drag-and-drop is optional. Dialogs are native `<dialog>` elements. The funnel chart has value labels, keyboard tooltips and a table view. The UI respects `prefers-reduced-motion`.
- **Responsive layout.** It works on phones and wide screens alike, with a collapsible sidebar and mobile navigation.

## Stack

| Part | Stack |
| --- | --- |
| `frontend/` | Next.js 16 (App Router), React 19, TypeScript, Motion, Lucide icons, Geist font |
| `backend/` | NestJS 12, TypeORM, JWT auth, class-validator, Multer |
| Database | PostgreSQL |
| Email | SMTP via Nodemailer (Mailpit in development) |
| Infrastructure | Docker Compose: Postgres, Mailpit, API, web app |

## Run locally

Start Postgres and Mailpit. You can skip Mailpit: when `SMTP_HOST` is empty, emails are logged to the console instead.

```bash
docker compose up -d db mailpit
```

```bash
cd backend && cp .env.example .env && npm install && npm run start:dev
```

```bash
cd frontend && npm install && npm run dev
```

The backend reads its settings from environment variables. See `backend/.env.example`, and either export the variables or use your own loader. `DEMO_MODE=true` seeds the demo data on first start. The frontend proxies `/api/*` to `BACKEND_URL`, which defaults to `http://localhost:4000`.

## API

All routes are under `/api`. Send `Authorization: Bearer <token>` on every route that isn't public.

| Method & path | Who | Purpose |
| --- | --- | --- |
| `POST /auth/register` | public | Candidate sign-up |
| `POST /auth/register-company` | public | Company and owner sign-up |
| `POST /auth/login` | public | Returns `{ token, user }` |
| `GET /auth/me` | any | Current user, with their company and its approval status |
| `GET /demo` | public | Demo accounts, when `DEMO_MODE` is on |
| `GET /admin/companies?status=` | admin | Company sign-ups (`pending`, `approved`, `rejected`) |
| `PATCH /admin/companies/:id` | admin | Approve or reject (`{ "status": "approved" }`) |
| `GET /users`, `POST /users` | company | List or add recruiters |
| `GET /jobs`, `GET /jobs/:id` | public | Open jobs, or one job's details |
| `GET /jobs/company` | staff | All of the company's jobs, with applicant counts |
| `POST /jobs`, `PATCH /jobs/:id` | staff | Create or update a job (including `status`) |
| `POST /jobs/:id/applications` | candidate | Apply (multipart: `cv`, `coverLetter`) |
| `GET /jobs/:id/applications` | staff | Applications for one job |
| `GET /applications` | staff | Applications across all of the company's jobs |
| `GET /applications/mine` | candidate | Own applications, with interviews |
| `PATCH /applications/:id/stage` | staff | Move an application in the pipeline |
| `GET /applications/:id/cv` | staff / owner | Download the CV |
| `POST /applications/:id/interviews` | staff | Schedule an interview |
| `GET /interviews` | staff / candidate | Upcoming interviews (the company's, or your own) |

## Notes

- TypeORM `synchronize` creates the schema for now. Add migrations and set `DB_SYNC=false` before going to production.
- CVs are stored on disk in `UPLOAD_DIR`, which is a Docker volume in Compose.
