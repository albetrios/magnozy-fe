/** What a member may do to contacts, as `useCan` answers it. */
export interface BulkPermissions {
  /** `contact:update` — add and remove tags. */
  canWrite: boolean;
  /** `contact:delete`. */
  canDelete: boolean;
  /** `contact:export` (Owners and Admins). */
  canExport: boolean;
}

/** A kind of bulk action on selected contacts, each behind its own permission. */
export type BulkActionKind = 'tag' | 'export' | 'delete';

/**
 * The bulk actions a member may take on selected contacts, in the bars' order — what the
 * desktop bulk card builds its buttons from, and what {@link canSelectContacts} counts.
 */
export function bulkActionKindsOf({
  canWrite,
  canDelete,
  canExport,
}: BulkPermissions): BulkActionKind[] {
  const kinds: BulkActionKind[] = [];
  if (canWrite) kinds.push('tag');
  if (canExport) kinds.push('export');
  if (canDelete) kinds.push('delete');
  return kinds;
}

/**
 * Whether contacts can be selected at all: only by a member with a bulk action to take (#53).
 * The one rule behind the table's row checkboxes and the phone Select toggle.
 */
export function canSelectContacts(permissions: BulkPermissions): boolean {
  return bulkActionKindsOf(permissions).length > 0;
}
