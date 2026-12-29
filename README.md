# AuditFlow

An agency lead-to-consultation platform (FYP): a React frontend and a [FastAPI backend](backend/README.md).

## Run locally

Requires Node.js 22.12+ or 24, npm, and Python 3.14.

1. Start the backend by following [backend/README.md](backend/README.md).
2. Start the frontend:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open <http://localhost:5173>. The development server passes `/api` requests to the backend on port 8000. The landing page and the sample workspace also work without the backend.

`npm.cmd test` runs the unit tests and `npm.cmd run build` creates the production build.

## What works

| Area | Status |
|---|---|
| Sign-up with email confirmation, sign-in, sign-out, password reset and change | Connected |
| Leads: add, edit, close, delete, priority, activity timeline | Connected |
| Settings and branding, including the logo | Connected |
| Lead Form Setup, audit scope, publishing, public form at `/request/:formId`, website embed | Connected |
| Technical SEO audit: queue, worker, 10 checks, score, coverage, findings with evidence, comparison | Connected |
| Local SEO and Website Optimization audits | Connected; the Google listing and speed checks need an API key |
| Reports, appointments | Sample workspace only; a real workspace shows "Coming next" |

In development, emails are saved as text files in `backend/.data/emails` and are not sent.

## Real and sample workspaces

- A signed-in user sees the data of their own workspace (`LiveWorkspaceProvider`). Other workspaces cannot open it.
- The sample workspace opens with **Open sample workspace** or `/dashboard?demo=1`. It is labelled as a demo, stays in that browser tab, uses fixtures (`DemoWorkspaceProvider`), and resets on refresh.
- Pages read both through `useWorkspace`, so they share the same components.

## Frontend organization

- `src/constants/`: static content, navigation, labels, and demo fixtures.
- `src/services/`: API requests. `src/lib/api-client.ts` adds the CSRF token and reads errors.
- `src/contexts/`: the real and sample workspace providers.
- `src/components/`: shared interface parts and layouts.
- `src/features/`: pages with their own components, hooks, and schemas.
- `src/styles/`: shared theme and responsive styles.

## Scoring, stages, and report approval

These rules follow Deliverable-I. Reports run on sample data only. The backend calculates real audits with the same rules:

- **Checks:** `src/constants/audit-checks.ts` lists the TS, LS, and WO checks with their weights. `src/lib/audit-scoring.ts` calculates module scores, coverage, and the overall score from check states. Fixture scores are never typed by hand.
- **Priority:** `src/lib/lead-priority.ts` applies the four-factor formula. The lead drawer shows each factor.
- **CRM stages:** New Lead, Audit Completed, Report Sent, Meeting Scheduled, and Closed are derived in `src/lib/lead-workflow.ts`. Closing a lead is the only manual stage change.
- **Reports:** every report starts as a draft and needs approval before it can be sent. Approved reports are published only when the mail server accepts the email, so a queued demo email never moves the lead. Published links can be revoked.
- **Leads:** contact name, business name, email, and website are required. Leads can be edited, closed with a note, or deleted.
- **Activity timeline:** each lead keeps a history with a time and actor. Real entries come from the API; `src/lib/demo-timeline.ts` builds the sample history. The dashboard shows the newest entries.
- **Business category:** "Run audit" in the lead drawer queues a new audit and can set the category by hand. The choice is saved on the lead and used by later audits. Reports add a short note for the category.
- **Report summary:** a draft summary can be edited or regenerated from the saved audit results. This preview always uses the template; AI drafting needs the backend.
