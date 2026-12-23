import {
  leadingCharacters,
  personInitials,
} from '@/shared/components/Cells/PersonAvatar/person-name.ts';
import type { RoleKey } from '@/shared/components/SettingsModal/account/account-roles.ts';

/** magnozy-be's cap on one invite (membership.constants.ts:64). */
const INVITE_EMAILS_MAX = 20;

/** The drop's address shape (H:7699): something@something.tld, no spaces, a 2+ letter tld. */
export function looksLikeEmail(email: string): boolean {
  if (/\s/.test(email) || email.length > 254) return false;
  const at = email.indexOf('@');
  if (at < 1 || at !== email.lastIndexOf('@')) return false;
  const domain = email.slice(at + 1);
  const dot = domain.lastIndexOf('.');
  return dot > 0 && domain.length - dot - 1 >= 2;
}

/** The drop's split (H:7697): whitespace, commas or semicolons; lower-cased; blanks dropped. */
export function parseInviteEmails(text: string): string[] {
  return text
    .split(/[\s,;]+/)
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * The result of checking an invite draft: the emails to send, or why it cannot be sent.
 */
export type InviteCheck =
  | { kind: 'ok'; emails: string[] }
  | { kind: 'empty' }
  | { kind: 'invalid'; emails: string[] }
  | { kind: 'taken'; emails: string[] }
  | { kind: 'tooMany'; max: number };

/** Validate a draft against the members and invitations already here (H:7698–7703). */
export function checkInvite(text: string, existing: ReadonlySet<string>): InviteCheck {
  const drafts = parseInviteEmails(text);
  if (drafts.length === 0) return { kind: 'empty' };
  const invalid = drafts.filter((email) => !looksLikeEmail(email));
  if (invalid.length > 0) return { kind: 'invalid', emails: invalid };
  const taken = drafts.filter((email) => existing.has(email));
  if (taken.length > 0) return { kind: 'taken', emails: taken };
  const unique = [...new Set(drafts)];
  if (unique.length > INVITE_EMAILS_MAX)
    return { kind: 'tooMany', max: INVITE_EMAILS_MAX };
  return { kind: 'ok', emails: unique };
}

/** The members panel's role order, Owner first. */
export const ROLE_ORDER: readonly RoleKey[] = ['owner', 'admin', 'editor', 'viewer'];
/** The roles an invite or role change can assign (every role but Owner). */
export const ASSIGNABLE_ROLES: readonly RoleKey[] = ['admin', 'editor', 'viewer'];
/** The members panel's role filter: all roles or one. */
export type RoleFilter = 'all' | RoleKey;

/** People per role, in the drop's order (H:7692). */
export function countByRole<T>(rows: readonly T[], keyOf: (row: T) => RoleKey | null) {
  const counts: Record<RoleKey, number> = { owner: 0, admin: 0, editor: 0, viewer: 0 };
  for (const row of rows) {
    const key = keyOf(row);
    if (key) counts[key] += 1;
  }
  return counts;
}

/** The filter chip and the search box together (H:7711). */
export function filterPeople<T extends { name: string; email: string }>(
  rows: readonly T[],
  filter: RoleFilter,
  query: string,
  keyOf: (row: T) => RoleKey | null,
): T[] {
  const q = query.trim().toLowerCase();
  return rows.filter(
    (row) =>
      (filter === 'all' || keyOf(row) === filter) &&
      (!q || row.name.toLowerCase().includes(q) || row.email.toLowerCase().includes(q)),
  );
}

/** Two initials from a name, else from the email. */
export function initialsOf(name: string, email = ''): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return personInitials(name);
  return leadingCharacters(parts[0] ?? email, 2).toUpperCase();
}
