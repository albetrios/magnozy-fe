import { TwoFactorPage } from './TwoFactorPage.tsx';

/**
 * Two-factor route — TOTP verification after login when MFA is enabled.
 * Exports `Component` for the router's lazy() resolution.
 * Shell: the pathless `auth-shell` route in routeTree mounts AuthLayout.
 */
export function Component() {
  return <TwoFactorPage />;
}
