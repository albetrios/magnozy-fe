import { DashboardPage } from './DashboardPage.tsx';

/**
 * Dashboard route — lazy loaded.
 * Exports `Component` for the router's lazy() resolution.
 */
export function Component() {
  return <DashboardPage />;
}
