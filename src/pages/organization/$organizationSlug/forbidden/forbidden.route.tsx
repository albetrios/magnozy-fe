import { ForbiddenPage } from './ForbiddenPage.tsx';

/**
 * Forbidden route — lazy loaded.
 * Exports `Component` for the router's lazy() resolution.
 */
export function Component() {
  return <ForbiddenPage />;
}
