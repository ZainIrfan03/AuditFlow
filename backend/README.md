# AuditFlow backend

FastAPI, PostgreSQL, and Redis. **Phases 1 to 3 are built:** sign-up, login, workspaces, leads, the public lead form, and the Technical SEO audit, all connected to the frontend.

## Run it on Windows

Python 3.14 is required. Docker is not needed for development. Run these in PowerShell from `backend/`.

First time:

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install --no-cache-dir -r requirements-dev.txt
Copy-Item .env.example .env
```

Then start everything with one command, and keep the terminal open:

```powershell
.venv\Scripts\python -m scripts.dev
```

It runs PostgreSQL, a Redis stand-in, the database migrations, the audit worker, and the API. To run the parts separately, use `scripts.dev_services`, `alembic upgrade head`, `app.worker`, and `uvicorn app.main:app --no-access-log`, each with `python -m`.

Then start the frontend and create an account at <http://localhost:5173/register>. In development no email is sent: open the newest file in `.data/emails` and follow its link. For real email, set `EMAIL_MODE=smtp` and the SMTP values in `.env`.

An administrator can also create an account without email: `python -m app.cli create-user --email you@agency.com --name "Your Name" --workspace "Agency name"`.

Open <http://127.0.0.1:8000/api/docs> for the API documentation. `--no-access-log` matters: the default log prints search text, which can contain contact details. AuditFlow writes its own request log without it.

Run the tests with `.venv\Scripts\python -m pytest`. They start their own database and never touch your development data.

## Structure

| Path | Responsibility |
|---|---|
| `app/core/` | Settings, database, Redis, errors, request log, URL safety check (SG-1a, SG-1b) |
| `app/auth/` | Sign-up, login, sessions, CSRF, login lock, password change and reset |
| `app/email/` | Account emails, by SMTP or as files |
| `app/workspaces/` | Agency settings, branding, lead form setup |
| `app/public_forms/` | The form prospects fill in, with request limits |
| `app/leads/` | Leads, priority formula, closing, timeline |
| `app/audits/` | Audit queue, safe fetching (SG-1a to SG-1d, SG-1f), TS-01 to TS-10, scoring, findings |
| `app/worker.py` | Runs queued audits |
| `app/dashboard/` | Overview counts |
| `app/models.py` | Database tables; every change needs an Alembic migration |
| `app/cli.py` | Administrator account tool |

Requests that change data need the `X-CSRF-Token` header. Its value is returned by `/api/auth/login` and `/api/auth/me`.

## Phases

A phase starts only when the tests of the previous one pass.

| Phase | Work | Requirements | You need |
|---|---|---|---|
| **1. Core (built)** | Accounts, login, leads, timeline | FR-01, 02, 04, 05, 25 (closing), 26, 27, 41, 43; part of FR-03 | Nothing |
| **2. Connect the frontend (built)** | Sign-up, email confirmation, password reset, workspaces, settings, public lead form, audit scope; the frontend uses the API | UC-01, UC-02 (without the audit) | An SMTP account before real use |
| **3. Audit engine and Technical SEO (built)** | Worker and queue, safe fetching (SG-1c, d, f), TS-01 to TS-10, evidence, scoring, coverage. The browser step of FR-08 comes in Phase 4 | FR-06 to 10, 16 to 19, 39, 40 | Nothing |
| **4. Local SEO and Website Optimization** | Google Places, PageSpeed, sandboxed browser and egress proxy, keyword rules, verifier | FR-11 to 15, 32, 33, 35 | Google API key, Docker |
| **5. Reports and email** | Drafts from templates, then the LLM; approval, public link, SMTP, revocation | FR-20 to 24, 37, 38 | LLM key |
| **6. Calendly** | Booking token, webhook checks, appointments, cancellations | FR-28 to 30, 42 | Calendly plan with webhooks, public HTTPS address |
| **7. Machine learning** | Train and evaluate both classifiers, register models, release gate | FR-31, 34, 36, 44 | Labelled websites; **start collecting now** |
| **8. Release** | Docker deployment, backups, log retention, load and security tests | NFR-01 to 22 | Linux server (4 vCPU, 8 GB RAM) |

Machine learning runs in parallel as data collection, but it is integrated late on purpose. The specification already defines keyword rules as the fallback, so a delay in training cannot block the product.

## Corrections to the design document

1. **Self-registration and workspaces.** DR-14 excludes both, but public sign-up is a basic requirement. Every user and lead therefore belongs to one workspace, and a lead of another workspace returns 404. Users of the same workspace share its leads. Update DR-14, FR-43, UC-01, and the ERD.
2. **New tables.** `workspaces` stores the agency profile, branding, and Calendly link, which had no table. `lead_forms` stores the public form. The time zone is stored on `agency_users`.
3. **New lead columns.** `workspace_id`, `maps_url`, `audit_scope`, and `source` are not in the documented `leads` table. `agency_user_id` is empty for a lead that came from the public form.
4. **Public lead form and audit scope.** Add both as functional requirements.
5. **Approved reports can change.** A published report must keep the branding it was approved with. Add an `approved_snapshot` JSON column to `reports` (Phase 5).
6. **Booking token.** Use `<report_id>.<HMAC>`. An HMAC alone cannot be turned back into a report ID (Phase 6).
7. **Audit queue.** The document names Celery or RQ with a Redis queue. RQ does not run on Windows, and Celery does not officially support it. The `audits` table is the queue instead: a worker locks the oldest queued row with `FOR UPDATE SKIP LOCKED`. A lead and its audit are saved in one transaction, so FR-06's "enqueueing fails" case cannot happen. Redis keeps sessions and request limits. Update the technology table (Background worker), data store D8, and the background processing layer.
8. **When an audit starts (UC-02).** *Save & run audit* and the public lead form start an audit. *Save lead* does not.
9. **JavaScript pages (FR-08).** The document uses the browser only when a page has no title and little text. Many JavaScript pages do have a title, so the rule here is: no heading, less than 200 characters of text, and an external script. Until Phase 4 such pages are "not checked".
10. **Audit columns.** `audits` also stores `target_url`, `audit_scope`, and `retry_of`. Columns for Local SEO, Website Optimization, and model evidence are added with their phases.

## How an audit works

- It opens the page, `robots.txt`, the sitemap, the canonical URL, and up to 20 internal links, at most one request per second to each website, and stops after five minutes. Finished checks are kept.
- A website that blocks automated visits is not bypassed. Its audit fails with that reason, and nothing is claimed about the site.
- An audit with the scope "all" is *partial*, and its coverage is low, until Local SEO and Website Optimization exist.
- The CRM stage stays "New Lead" after an audit. It changes when the first report draft is saved in Phase 5.
- `AUDIT_USER_AGENT`, `AUDIT_WORKERS`, and `AUDIT_TIME_LIMIT_SECONDS` can be set in `.env`.

Migration `0002` moves accounts and leads from Phase 1 into one workspace named "My agency". It cannot be reversed.
