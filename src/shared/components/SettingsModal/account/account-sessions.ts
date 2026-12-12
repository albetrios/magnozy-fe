import type { Session } from '@/shared/api/session-contracts.ts';

const PHONE_HINT = /iphone|android|ipad|mobile|phone/i;

/** "Device · Browser" (H:7610), the parts that exist; null when neither does. */
export function sessionTitle(session: Session): string | null {
  const parts = [session.device, session.browser].filter((part): part is string =>
    Boolean(part),
  );
  return parts.length > 0 ? parts.join(' · ') : null;
}

/** The row's tile: a phone for a handheld agent, a laptop otherwise. */
export function isPhoneSession(session: Session): boolean {
  return PHONE_HINT.test(`${session.device ?? ''} ${session.browser ?? ''}`);
}
