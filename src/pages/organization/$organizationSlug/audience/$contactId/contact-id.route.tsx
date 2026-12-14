import { ContactPage } from './ContactPage.tsx';

/**
 * Contact drawer route — lazy loaded.
 * Exports `Component` for the router's lazy() resolution.
 */
export function Component() {
  return <ContactPage />;
}
