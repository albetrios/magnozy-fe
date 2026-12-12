import { Outlet } from '@tanstack/react-router';

/** `ORG/automations/$automationId` — holds the builder route (`edit`) over the list. */
export function AutomationIdLayout() {
  return (
    <div data-testid="automation-outlet" className="contents">
      <Outlet />
    </div>
  );
}
