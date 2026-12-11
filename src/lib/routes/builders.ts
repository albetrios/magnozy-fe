/**
 * Route builders — no hand-built route strings anywhere in app code.
 *
 * Builders return `{ to, params }` objects consumed by TanStack Router's typed
 * `Link` / `navigate`, so the router's path typing stays intact
 * (docs/reference/routing-and-tenancy.md §9). Add a builder whenever a new
 * routed island lands; never interpolate paths inline.
 *
 * This module holds the organization-level builders only — the ones the entry
 * chunk's guards, resolver and route tree call — and the `@/lib/routes/index.ts`
 * barrel re-exports them. A page that only some loads open keeps its builders in a module of its
 * own (`<page>-builders.ts`), imported by path, so they stay off the entry chunk on first paint.
 */

/** The organization picker (`/organization`). */
export function organizationPicker() {
  return { to: '/organization' } as const;
}

/**
 * An organization's home — every way into an organization lands here. It sends the
 * member on to the Dashboard (a suspended organization goes to its blocked state instead).
 */
export function organizationHome(organizationSlug: string) {
  return {
    to: '/organization/$organizationSlug',
    params: { organizationSlug },
  } as const;
}

/** The blocked state of a suspended or lapsed organization. */
/** The organization's Dashboard — the org home every member lands on. */
export function organizationDashboard(organizationSlug: string) {
  return {
    to: '/organization/$organizationSlug/dashboard',
    params: { organizationSlug },
  } as const;
}

export function organizationSuspended(organizationSlug: string) {
  return {
    to: '/organization/$organizationSlug/suspended',
    params: { organizationSlug },
  } as const;
}
