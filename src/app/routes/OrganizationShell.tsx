import { Component as OrganizationLayout } from '@/pages/organization/$organizationSlug/organization-slug.route.tsx';

/**
 * The org shell's island — the organization layout, loaded as one chunk by the
 * `$organizationSlug` route.
 */
export function Component() {
  return <OrganizationLayout />;
}
