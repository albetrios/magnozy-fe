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

/** The workspace picker (`/workspaces`, D10 — formerly `/organization`). */
export function organizationPicker() {
  return { to: '/workspaces' } as const;
}

/**
 * An organization's home — every way into an organization lands here. It sends the
 * member on to Automations (a paused organization goes to its blocked state instead).
 */
export function organizationHome(organizationSlug: string) {
  return {
    to: '/organization/$organizationSlug',
    params: { organizationSlug },
  } as const;
}

/** The organization's Automations — the org home every member lands on (D69). */
export function organizationAutomations(organizationSlug: string) {
  return {
    to: '/organization/$organizationSlug/automations',
    params: { organizationSlug },
  } as const;
}

/** The blocked state of a paused (suspended or lapsed) organization. */
export function organizationPaused(organizationSlug: string) {
  return {
    to: '/organization/$organizationSlug/paused',
    params: { organizationSlug },
  } as const;
}

/** The in-organization "you can't open this" state (D10 — formerly `/unauthorized`). */
export function organizationForbidden(organizationSlug: string) {
  return {
    to: '/organization/$organizationSlug/forbidden',
    params: { organizationSlug },
  } as const;
}
