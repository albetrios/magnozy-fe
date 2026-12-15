# Production readiness — go / no-go

**Status (2026-10-17): No-go for paying customers.** The app runs in production
(`magnozy-fe.netlify.app`, deployed by GitHub Actions on a release), and every screen is
wired to magnozy-be.
The backend's side of the same list lives in magnozy-be's
`docs/deployment/launch-checklist.md`.

This is the single source of truth for "can we ship?". It complements the
step-by-step [pre-launch checklist](deployment-and-pre-launch.md#pre-launch-checklist)
and the [path-to-production gate](path-to-production.md).

## What's already production-grade

The frontend **shell** is solid:

- Reactive auth layer (in-memory token, single-flight refresh + Web Locks,
  refresh-rotation safety, cross-tab logout, idle + absolute session caps).
- Security: CSP (header + meta + Trusted Types report-only), CSRF header,
  redirect safety, password breach/strength checks, telemetry URL scrubbing,
  reset/verify token containment. See [security-model.md](../reference/security-model.md).
- Quality gates: biome, eslint, tsc, knip, tsdoc budget, token validator,
  structure validator, **SonarQube clean**, colocated unit tests + coverage ratchet,
  E2E (Chromium), patch-coverage, contract-drift, SBOM, gitleaks/semgrep/CodeQL.
- Accessibility: skip links, route announcer, form-error association, focus via
  Radix. Per-route error boundaries, offline support, new-deployment reload.
- Cookie consent gating for analytics.

## Blockers — work to do before launch

### A. Backend & infrastructure

- [x] **magnozy-be deployed** — Railway, production released from a tagged release with a manual
      approval (magnozy-be `release-deploy.yml`).
- [ ] **Settle the open backend requests** — magnozy-be issue #34 (the open API requests the frontend depends on).
- [ ] **Confirm the auth contract** (not re-verified 2026-10-17): HttpOnly refresh cookie
      (`SameSite=Lax`+), refresh-session rotation with reuse-detection, `X-Requested-With`
      rejection, CORS for the frontend origin.
- [ ] **Production env / secrets** (not re-verified 2026-10-17) — `VITE_API_BASE_URL` (HTTPS),
      `VITE_SENTRY_DSN`, `VITE_POSTHOG_KEY`/`HOST`, `CSP_REPORT_URI`,
      `VITE_PRIVACY_POLICY_URL`, and `config.js` runtime injection per environment.
- [x] **Git remote + CI/CD** — `albetrios/magnozy-fe`; rulesets as code (`pnpm github:sync`).
- [ ] **Custom domain, DNS / TLS.** Only `*.netlify.app` is configured; `netlify.toml` and
      `_headers` carry the security headers.
- [ ] **SRI for `config.js`** — deploy entrypoint must hash the generated file and inject
      `integrity` (see security-model.md accepted-risk #3).

### B. Verify against a real environment

- [ ] Staging smoke against deployed magnozy-be + Netlify preview/production.
- [ ] Lighthouse budgets against real endpoints.
- [ ] Cross-browser E2E — the main suite is Chromium-only (2 cross-browser specs exist);
      validate Safari/Firefox on the screens customers use most.
- [ ] Real-failure observability: Sentry errors (PII scrubbed) and PostHog **after consent**.
      Product analytics track sign-in, session, tenancy and settings events but no
      product action yet.

### C. Legal / compliance / product

- [ ] **Privacy policy + terms.** Privacy is an external link (`VITE_PRIVACY_POLICY_URL`);
      there is no terms page.
- [ ] **India's DPDP Act** — core duties (notice, consent, security safeguards, breach
      notification, retention) apply from 2027-05-13. The
      notices and the data-processing agreement do not exist yet.
- [ ] **Billing in ₹.** The billing settings are Stripe-based and the plans are priced in USD;
      the owner chose Razorpay in ₹ (2026-10-17), so these screens change with the backend.

### D. In-repo gaps closed

- [x] **Cookie consent** — PostHog and Sentry replay / profiling gated behind `ConsentBanner` + `useConsentStore` (claude.com's model: Customize · Reject all · Accept all, Necessary / Analytics); the answer is this browser's, kept in a one-year first-party cookie with its policy version, never cleared by signing out, Global Privacy Control honored, changed from "Privacy choices" or Settings › Account › Privacy; signed-in answers go to the account as a receipt.
- [x] **robots.txt** — `Disallow: /` (auth-gated admin app). A marketing site needs its own host.
- [x] **HTTP-only frontend** — always `apiClient` / `authFetch` → magnozy-be.
- [x] **404 without a console error** (2026-10-17) — the root route hands the router its lazy
      `NotFoundPage` itself, so an unknown or inaccessible organization slug no longer suspends it
      cold through `use()`.
- [x] This document.

## Go / no-go

**No-go** until **Section A** is complete and **Section B** has been run green
against a deployed API. Section C is required before charging customers: the legal items are
your product/legal call, and billing in ₹ needs the backend change first.

When A + B are green, run the [path-to-production gate](path-to-production.md):
runbook → pre-launch checklist → release.
