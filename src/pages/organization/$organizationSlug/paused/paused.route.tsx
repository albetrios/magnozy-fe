import { PausedPage, type PausedPageProps } from './PausedPage.tsx';

/**
 * Paused-organization route — lazy loaded.
 * Exports `Component` for the router's lazy() resolution; the organization shell's
 * error screen renders it too, with `canBill={false}` (#77).
 */
export function Component(props: PausedPageProps) {
  return <PausedPage {...props} />;
}
