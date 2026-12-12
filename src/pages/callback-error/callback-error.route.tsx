import { CallbackErrorPage } from './CallbackErrorPage.tsx';

/**
 * Sign-in failed route — lazy loaded.
 * Exports `Component` for the router's lazy() resolution.
 */
export function Component() {
  return <CallbackErrorPage />;
}
