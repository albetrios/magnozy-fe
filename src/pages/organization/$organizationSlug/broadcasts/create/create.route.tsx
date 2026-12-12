import { CreatePage } from './CreatePage.tsx';

/**
 * New broadcast route — lazy loaded.
 * Exports `Component` for the router's lazy() resolution.
 */
export function Component() {
  return <CreatePage />;
}
