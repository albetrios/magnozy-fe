import { Component as AppLayout } from '@/shared/layouts/AppLayout/index.ts';

/**
 * The org-scoped shell: mounts the shared AppLayout (the section bar header +
 * `Outlet`) that every organization page renders inside.
 */
export function OrganizationLayout() {
  return <AppLayout />;
}
