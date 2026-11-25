# AuditFlow

React frontend for the AuditFlow FYP: an agency lead-to-consultation platform.

## Run locally

Requires Node.js 22.12+ or Node.js 24 and npm.

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open the local address printed by Vite. On Windows, `npm.cmd` works when PowerShell blocks the `npm.ps1` launcher.

```powershell
npm.cmd run build
npm.cmd run preview
```

## Frontend organization

- `src/constants/`: static landing content, navigation, demo fixtures, and route messaging.
- `src/components/ui/`: reusable interface primitives.
- `src/components/layout/`: common site header and footer.
- `src/features/landing/`: landing page and its independently composed sections.
- `src/lib/query-client.ts`: shared TanStack Query client for future API queries and mutations.
- `src/styles/`: shared theme and responsive styling, with Tailwind CSS available.

The landing page follows the supplied design. Unsupported claims about custom domains, map rankings, fixed scan times, customer counts, and a custom scheduler have been replaced with copy consistent with the approved MVP.

The workflow and report previews are explicitly illustrative. The Product section contains four selectable stages with focused previews. Its tour advances once while visible, stops on selection, and respects reduced-motion preferences. The hero has a separate circular workflow animation. Mobile navigation and section links work. The Create Workspace page uses React Hook Form and Zod for validation, Agency/Freelancer selection, and password visibility controls. Valid submission is a frontend-only preview; passwords are not transmitted or saved, and no account is created. The Sign In page uses the same layout and shared fields, React Hook Form, and Zod. It includes a session-preference checkbox and an inline password-recovery form. Authentication, persistent sessions, and reset email delivery are not connected; valid forms show honest preview feedback. No backend, audit engine, email service, or Calendly integration is implemented in this milestone. TanStack Query is configured; this static landing page has no API data to fetch.

## Registration validation tests

With Node.js 24, run `npm.cmd test` from `frontend/`. The tests cover registration, sign-in, recovery email validation, account types, password limits and confirmation, session preference values, and preservation of password characters.

## Agency dashboard preview

Open `/dashboard` to explore the frontend-only sample workspace. It is intentionally accessible for design review and is not a protected, authenticated session. The dashboard includes shared workspace navigation, statistics calculated from demo leads, searchable recent leads, an activity feed, and a lead details drawer. New demo leads and activity live in React state and reset on refresh. Adding a record does not queue audits, send email, or create appointments. Unimplemented sidebar destinations are clearly disabled. Future API operations will use TanStack Query when the FastAPI backend is connected.

`npm.cmd test` also covers draft lead validation, URL shape validation, lead search, and consistent dashboard totals. URL validation in this frontend is not a server-side SSRF security boundary.

## Leads CRM and Lead Form Setup

Open `/leads` for the CRM, including combined search, audit-status/priority/scope filters, CRM-stage tabs, pagination, and the shared lead details drawer. **Add New Lead** opens `/leads/new` in a separate browser tab for manual entry. Saving adds the demo lead to the current tab and shares it with open tabs on the same origin. Use **Lead Form Setup** to open `/leads/setup`, edit the form content, audit scope, optional fields, and agency name/color, and see the changes in a read-only live design preview. React Hook Form and Zod validate both forms.

Dashboard, CRM, and form setup share React context for this frontend milestone. Navigation between these pages preserves demo leads and saved form configuration; refreshing resets them. There is no database persistence or authentication enforcement. Hosted form URLs, iframe embeds, public submissions, actual audit processing, and email delivery remain unavailable until backend integration. Pages are split into separate bundles with an accessible loading state.

Lead Form Setup also includes audit-scope radio cards, locked core-field indicators, optional-field switches, desktop/mobile preview modes, and a full prospect-preview dialog. Save/discard controls show the current preview draft state. The two distribution cards deliberately keep copy actions disabled until a real published URL/embed is available. No production, encryption-certification, fixed scan-time, ranking, or live-synchronization claims are made by this preview.

Lead Form Setup preview behavior was also checked in the browser: live heading updates, desktop/mobile preview switching, discard restoring saved values, saving scope/optional fields across CRM navigation, and the full preview dialog. The mobile page was checked at 390px with no horizontal overflow; no browser console errors were reported during this check.

Agency branding now includes a reusable logo uploader with PNG/JPEG/WebP support, a 2 MB limit, file-signature/image-decoding checks, replace/remove actions, and preview-only in-memory storage. The uploaded logo appears in both inline and full prospect previews. Browser checks covered upload, removal, restoring the saved logo with Discard, and display in the full preview. Permanent upload storage is not implemented.
