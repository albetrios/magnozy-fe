import { Outlet } from '@tanstack/react-router';

/**
 * `$broadcastId/` — the report's route, and the parent of `edit/`. The
 * editor child draws its own sheet, so this layout only gives it the
 * outlet (the report lands here in L36).
 */
export function BroadcastIdLayout() {
  return <Outlet />;
}
