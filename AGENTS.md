# AuditFlow development conventions

- Implement one requested screen or milestone at a time using the supplied designs.
- Frontend: React, Vite, TypeScript, and Tailwind CSS. Do not switch to Next.js.
- Use clear names for function arguments, props, state, variables, and components.
- Centralize static content, fixture data, navigation, labels, and configuration in `frontend/src/constants/`, with separate files by purpose.
- Use TanStack Query for API server state, mutations, caching, and invalidation. Do not create fake API requests for static content.
- Use React Hook Form and Zod for new forms: keep schemas separate, use shared fields, and keep API operations in TanStack Query hooks when a backend exists.
- Keep common UI, layouts, hooks, and utilities in shared locations and import them.
- Follow the Single Responsibility Principle. Pages compose sections; components, hooks, and services each have a focused responsibility.
- Reuse components and avoid duplicated UI or business logic.
- Keep demo fixtures visibly distinct from live data. Do not imply implemented authentication, scans, email delivery, or bookings before integration.
- Preserve the approved MVP: Technical SEO, Local SEO, Website Optimization, reports, and direct Calendly booking. No custom scheduler or unsupported ranking claims.
- Include responsive layouts, accessible controls, and appropriate interaction states.
- Use `#00BF62` as the primary brand green across all screens, via shared tokens in `frontend/src/styles/theme.css`. Primary text is `#0A0D0B`.
- Run the production build after frontend changes and report verification limits honestly.
