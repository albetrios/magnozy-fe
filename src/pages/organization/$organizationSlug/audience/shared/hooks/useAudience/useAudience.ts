import { type QueryClient, useQueryClient } from '@tanstack/react-query';

import i18n from '@/lib/i18n/i18n.ts';
import { isRecordChanged } from '@/shared/errors/HttpError.ts';
import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { pollFirstPages, useCursorList } from '@/shared/hooks/useCursorList/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import * as api from '../../audience-api.ts';
import {
  BULK_DELETE_GRACE_MS,
  type Contact,
  type ContactDetail,
  type ContactProperty,
  type ContactTag,
  type PropertyType,
  type TagColor,
} from '../../audience-contracts.ts';
import { propertyKeyOf, propertyOptionsOf } from '../../audience-properties.ts';
import { audienceQueryKeys } from '../../audience-query-keys.ts';

const t = (key: string, options?: Record<string, unknown>) =>
  i18n.t(key, { ns: AUDIENCE_NS, ...options });

/** How often an export is asked whether its file is ready, and for how long. */
const EXPORT_POLL_MS = 1500;
const EXPORT_POLL_LIMIT = 40;

/** The contacts of the account, filtered, sorted, from the URL's `page` cursor on. */
export function useContacts(
  accountId: string | null,
  query: Record<string, string>,
  page: string,
) {
  const organizationId = useOrganizationId();
  return useCursorList<Contact, api.ContactPage>({
    queryKey: audienceQueryKeys.list(organizationId, accountId, query, page),
    queryFn: (after) =>
      api.listContacts(accountId ?? '', query, after ?? (page || undefined)),
    enabled: organizationId !== null && accountId !== null,
    notifyOnError: false,
  });
}

/** The account's tags with their counts. */
export function useContactTags(accountId: string | null) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: audienceQueryKeys.tags(organizationId, accountId),
    queryFn: () => api.listContactTags(accountId ?? ''),
    enabled: organizationId !== null && accountId !== null,
    notifyOnError: false,
  });
}

/** The account's automations by name (the filter's pickers). */
export function useAutomationNames(accountId: string | null, enabled = true) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: [...audienceQueryKeys.account(organizationId, accountId), 'automations'],
    queryFn: () => api.listAutomationNames(accountId ?? ''),
    enabled: enabled && organizationId !== null && accountId !== null,
    notifyOnError: false,
    staleTime: 60_000,
  });
}

/** The account's custom properties. */
export function useContactProperties(accountId: string | null) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: audienceQueryKeys.properties(organizationId, accountId),
    queryFn: () => api.listContactProperties(accountId ?? ''),
    enabled: organizationId !== null && accountId !== null,
    notifyOnError: false,
  });
}

/** The keys every contact write refreshes: the lists, the tags, the open contacts. */
function contactWriteKeysOf(organizationId: string | null, accountId: string | null) {
  return [
    audienceQueryKeys.lists(organizationId, accountId),
    audienceQueryKeys.tags(organizationId, accountId),
    audienceQueryKeys.contacts(organizationId),
  ];
}

/** {@link contactWriteKeysOf} for the account on screen. */
function useContactWriteKeys(accountId: string | null) {
  return contactWriteKeysOf(useOrganizationId(), accountId);
}

/**
 * The organization and account a queued-job write was started on (#55). Its
 * variables carry both, and the reads after it go there: TanStack hands a
 * pending write the latest render's options, so an organization or account
 * taken from the hook would be the one on screen when the answer lands, and the
 * one the job runs on never read again.
 */
interface JobAccount {
  organizationId: string | null;
  accountId: string | null;
}

/** A queued-job write's variables, with the {@link JobAccount} it was started on. */
type OnAccount<TVars> = TVars & JobAccount;

/** When a queued job's first-page rounds run: 1.5, 3, 6 and 12 seconds after it starts. */
const QUEUED_JOB_ROUNDS_MS = [1500, 3000, 6000, 12_000] as const;

/** When its full read runs: 24 seconds after it starts. */
const QUEUED_JOB_FULL_READ_MS = 24_000;

/** One pending read of an account: when it is due, whether it is the full read, its timer. */
interface PendingRead {
  at: number;
  full: boolean;
  timer: ReturnType<typeof setTimeout>;
}

/** Per query client, each account's pending reads, by the account's lists key. */
const pendingReadsOf = new WeakMap<QueryClient, Map<string, PendingRead[]>>();

/** Takes one read off its account's schedule once it has run; an empty schedule is dropped. */
function dropPendingRead({
  schedules,
  scheduleId,
  read,
}: {
  schedules: Map<string, PendingRead[]>;
  scheduleId: string;
  read: PendingRead;
}) {
  const left = (schedules.get(scheduleId) ?? []).filter((other) => other !== read);
  if (left.length > 0) schedules.set(scheduleId, left);
  else schedules.delete(scheduleId);
}

/**
 * The reads after a queued-job write, for the organization and account it names
 * ({@link JobAccount}). `readNow(on)` is the answer's own: every contact write
 * key. `readAfterJob(on, startAfterMs)` reads the contacts again a few times
 * over the next half minute (#55). magnozy-be answers a tag rename, merge, delete
 * or bulk tag before its background job has moved the contacts (there is no
 * job-status route), so the one read on the answer still shows "0 people" or the
 * old name. The first four rounds read the tags and
 * the list's first page — the pages after it only when that page moved
 * ({@link pollFirstPages}) — so a list scrolled K pages deep costs 2 requests a
 * round while its first page keeps its rows (K + 1 when it moved), not K + 1
 * plus the Segments menu's counts (one list request per rule set) every round:
 * five full rounds ran past magnozy-be's 100 requests a minute. The last round
 * reads every contact write key: every loaded page, the counts, the open
 * contacts. An account has one schedule at a time, so jobs that overlap share
 * it instead of five reads each: a new job's rounds run from its own start; the
 * pending rounds due before its first are kept, the later ones dropped; and the
 * one full read runs at the later of its own time and the pending one's (a bulk
 * delete's, after its undo window) — about 9 timers at most. No cleanup on
 * unmount: the query client outlives the page, and a read with no one watching
 * only marks the query stale.
 */
function useQueuedJobReads() {
  const queryClient = useQueryClient();
  const readNow = (on: JobAccount) => {
    for (const queryKey of contactWriteKeysOf(on.organizationId, on.accountId)) {
      void queryClient.invalidateQueries({ queryKey });
    }
  };
  const readAfterJob = (on: JobAccount, startAfterMs = 0) => {
    const listsKey = audienceQueryKeys.lists(on.organizationId, on.accountId);
    const tagsKey = audienceQueryKeys.tags(on.organizationId, on.accountId);
    const schedules = pendingReadsOf.get(queryClient) ?? new Map<string, PendingRead[]>();
    pendingReadsOf.set(queryClient, schedules);
    const scheduleId = JSON.stringify(listsKey);
    const pending = schedules.get(scheduleId) ?? [];
    const now = Date.now();
    const startsAt = now + startAfterMs;
    const firstRoundAt = startsAt + QUEUED_JOB_ROUNDS_MS[0];
    const kept = pending.filter((read) => !read.full && read.at < firstRoundAt);
    for (const read of pending) if (!kept.includes(read)) clearTimeout(read.timer);
    const pendingFullAt = pending.find((read) => read.full)?.at ?? 0;
    const reads = [...kept];
    const schedule = (at: number, full: boolean) => {
      const read: PendingRead = {
        at,
        full,
        timer: setTimeout(() => {
          dropPendingRead({ schedules, scheduleId, read });
          if (full) {
            readNow(on);
            return;
          }
          void queryClient.invalidateQueries({ queryKey: tagsKey });
          pollFirstPages(queryClient, listsKey);
        }, at - now),
      };
      reads.push(read);
    };
    for (const delay of QUEUED_JOB_ROUNDS_MS) schedule(startsAt + delay, false);
    schedule(Math.max(startsAt + QUEUED_JOB_FULL_READ_MS, pendingFullAt), true);
    schedules.set(scheduleId, reads);
  };
  return { readNow, readAfterJob };
}

/** Add or remove one tag on the selected contacts (a queued job, read again after it). */
export function useBulkTag() {
  const reads = useQueuedJobReads();
  return useAppMutation({
    mutationFn: (
      vars: OnAccount<{
        action: 'add_tag' | 'remove_tag';
        tag: string;
        selection: api.ContactSelection;
      }>,
      action,
    ) =>
      api.bulkTag(
        vars.accountId ?? '',
        vars.action,
        vars.tag,
        vars.selection,
        action.idempotencyKey,
      ),
    successMessage: (count, vars) =>
      t(
        vars.action === 'add_tag'
          ? AUDIENCE_KEYS.toast.tagged
          : AUDIENCE_KEYS.toast.untagged,
        {
          count,
          tag: vars.tag,
        },
      ),
    onSuccess: (_count, vars) => {
      reads.readNow(vars);
      reads.readAfterJob(vars);
    },
  });
}

/**
 * Start erasing the selected contacts. magnozy-be holds the erase for a
 * 10-second grace (`restore_until`), so the caller offers Undo
 * ({@link useRestoreBulkDeletion}) at once; the toast is the caller's. The
 * reads after the job start when that grace ends ({@link BULK_DELETE_GRACE_MS}).
 */
export function useBulkDelete() {
  const reads = useQueuedJobReads();
  return useAppMutation({
    mutationFn: (vars: OnAccount<{ selection: api.ContactSelection }>, action) =>
      api.bulkDelete(vars.accountId ?? '', vars.selection, action.idempotencyKey),
    onSuccess: (_deletion, vars) => {
      reads.readNow(vars);
      // From the end of the undo window, timed by its length (not `restore_until`
      // against this device's clock).
      reads.readAfterJob(vars, BULK_DELETE_GRACE_MS);
    },
  });
}

/**
 * Undo a bulk delete inside its grace window. A restore that comes too late
 * (`409 contact_bulk_deletion_started`) raises the standard error toast.
 */
export function useRestoreBulkDeletion(accountId: string | null) {
  return useAppMutation({
    mutationFn: (deletionId: string, action) =>
      api.restoreBulkDeletion(deletionId, action.idempotencyKey),
    invalidateKeys: useContactWriteKeys(accountId),
  });
}

/** The account's latest posts and reels (the engagement rule's post picker). */
export function useAccountMedia(accountId: string | null, enabled = true) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: [...audienceQueryKeys.account(organizationId, accountId), 'media'],
    queryFn: () => api.listAccountMedia(accountId ?? ''),
    enabled: enabled && organizationId !== null && accountId !== null,
    notifyOnError: false,
    staleTime: 60_000,
  });
}

/** Wait for an export's file: ask until it is completed or failed, or give up. */
async function waitForExport(exportId: string): Promise<api.ContactExportReady> {
  for (let attempt = 0; attempt < EXPORT_POLL_LIMIT; attempt += 1) {
    const state = await api.getContactExport(exportId);
    if (state.status === 'completed' && state.download_url) {
      return { url: state.download_url, rows: state.row_count ?? 0 };
    }
    if (state.status === 'failed') break;
    await new Promise((resolve) => setTimeout(resolve, EXPORT_POLL_MS));
  }
  throw new Error('contact_export_unfinished');
}

/**
 * Export the selection, or every match of the filters, as a CSV file
 * (magnozy-be builds it in the background; audience.md's sync CSV is the
 * prototype's). A loading toast stays up until the file's link is ready.
 */
export function useExportContacts(accountId: string | null) {
  return useAppMutation({
    mutationFn: async (selection: api.ContactSelection, action) => {
      const toastId = `audience-export-${action.idempotencyKey}`;
      notify.loading(t(AUDIENCE_KEYS.toast.exporting), { id: toastId });
      try {
        const started = await api.startContactExport(
          accountId ?? '',
          selection,
          action.idempotencyKey,
        );
        const ready = await waitForExport(started.id);
        notify.success(t(AUDIENCE_KEYS.toast.exported, { count: ready.rows }), {
          id: toastId,
          duration: Infinity,
          action: {
            label: t(AUDIENCE_KEYS.toast.download),
            onClick: () => window.open(ready.url, '_blank', 'noopener'),
          },
        });
        return ready;
      } catch (error) {
        notify.dismiss(toastId);
        throw error;
      }
    },
  });
}

/** How long a done message that names saved segments stays: long enough to read them. */
const USED_BY_TOAST_MS = 9_000;

/** How many segments a done message names; it counts the rest ("+2"), so it stays short. */
const USED_BY_TOAST_NAMES = 3;

function shownNames(names: readonly string[]): string {
  const rest = names.length - USED_BY_TOAST_NAMES;
  const shown = names.slice(0, USED_BY_TOAST_NAMES);
  return (rest > 0 ? [...shown, `+${String(rest)}`] : shown).join(', ');
}

/** A tag change's done message, naming the saved segments that still use the old tag. */
function notifyTagChanged(message: string, namedSegments: readonly string[]) {
  const segmentNames = [...new Set(namedSegments)];
  if (segmentNames.length === 0) {
    notify.success(message);
    return;
  }
  notify.success(message, {
    description: t(AUDIENCE_KEYS.tags.usedBy, {
      count: segmentNames.length,
      names: shownNames(segmentNames),
    }),
    duration: USED_BY_TOAST_MS,
  });
}

/** The saved segments that use the tag another one goes into: magnozy-be names only the other's. */
interface IntoSegments {
  intoSegments?: readonly string[];
}

/** Rename or recolour one tag (a rename is a queued job, read again after it). */
export function useUpdateTag() {
  const reads = useQueuedJobReads();
  return useAppMutation({
    mutationFn: (
      vars: OnAccount<
        { tag: ContactTag; name?: string; color?: TagColor } & IntoSegments
      >,
    ) =>
      api.updateContactTag(vars.tag.id, {
        ...(vars.name ? { name: vars.name } : {}),
        ...(vars.color ? { color: vars.color } : {}),
      }),
    // A new name is a queued job on the contacts; a colour alone is not.
    onSuccess: (segmentNames, vars) => {
      if (vars.name) {
        notifyTagChanged(
          t(AUDIENCE_KEYS.toast.renamed, { from: vars.tag.tag, to: vars.name }),
          [...segmentNames, ...(vars.intoSegments ?? [])],
        );
      } else {
        notify.success(t(AUDIENCE_KEYS.toast.recoloured, { tag: vars.tag.tag }));
      }
      reads.readNow(vars);
      if (vars.name) reads.readAfterJob(vars);
    },
  });
}

/** Merge one tag into another (a queued job, read again after it). */
export function useMergeTag() {
  const reads = useQueuedJobReads();
  return useAppMutation({
    mutationFn: (
      vars: OnAccount<{ from: ContactTag; into: ContactTag } & IntoSegments>,
    ) => api.mergeContactTags([vars.from.id], vars.into.id),
    onSuccess: (segmentNames, vars) => {
      notifyTagChanged(
        t(AUDIENCE_KEYS.toast.merged, { from: vars.from.tag, to: vars.into.tag }),
        [...segmentNames, ...(vars.intoSegments ?? [])],
      );
      reads.readNow(vars);
      reads.readAfterJob(vars);
    },
  });
}

/** Delete one tag; it comes off every contact (a queued job, read again after it). */
export function useDeleteTag() {
  const reads = useQueuedJobReads();
  return useAppMutation({
    mutationFn: (vars: OnAccount<{ tag: ContactTag }>) =>
      api.deleteContactTag(vars.tag.id),
    successMessage: (_data, vars) =>
      t(AUDIENCE_KEYS.toast.tagDeleted, { tag: vars.tag.tag }),
    onSuccess: (_data, vars) => {
      reads.readNow(vars);
      reads.readAfterJob(vars);
    },
  });
}

/** Create a custom property; it becomes a column, switched on. */
export function useCreateProperty(accountId: string | null) {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  const propertiesKey = audienceQueryKeys.properties(organizationId, accountId);
  return useAppMutation({
    mutationFn: (vars: { label: string; type: PropertyType; options: string }) => {
      // The account's keys (at most 20, read by the page): a second `property` becomes `property_2`.
      const cached = queryClient.getQueryData<ContactProperty[]>(propertiesKey) ?? [];
      return api.createContactProperty({
        channelAccountId: accountId ?? '',
        key: propertyKeyOf(vars.label, new Set(cached.map((property) => property.key))),
        label: vars.label,
        type: vars.type,
        options: vars.type === 'one_of' ? propertyOptionsOf(vars.options) : undefined,
      });
    },
    invalidateKeys: [propertiesKey],
    successMessage: (property) =>
      t(AUDIENCE_KEYS.toast.created, { name: property.label }),
  });
}

/** One contact's detail (the drawer). A missing contact is the drawer's to handle. */
export function useContact(contactId: string) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: audienceQueryKeys.contact(organizationId, contactId),
    queryFn: () => api.getContact(contactId),
    enabled: organizationId !== null && contactId !== '',
    notifyOnError: false,
  });
}

/**
 * Change one contact — tags, note, properties, the automations switch. Each
 * save is silent (the drawer shows the change); the answer replaces the
 * cached contact, and the table refreshes for the tags and properties.
 */
export function useUpdateContact(contactId: string, accountId: string | null) {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  return useAppMutation({
    mutationFn: (patch: api.ContactPatch) => api.updateContact(contactId, patch),
    invalidateKeys: [
      audienceQueryKeys.lists(organizationId, accountId),
      audienceQueryKeys.tags(organizationId, accountId),
    ],
    onSuccess: (contact) => {
      queryClient.setQueryData(
        audienceQueryKeys.contact(organizationId, contactId),
        contact,
      );
    },
  });
}

/** A note to store in place of `base`, the note the text was built on (`null` for none). */
export interface NoteSave {
  note: string | null;
  /** The stored notes this save may replace: the one it was built on, and its own lost saves. */
  bases: readonly string[];
  /** An earlier save was never answered: what is stored is read first. */
  isUnsure: boolean;
}

/** A {@link NoteSave} with the contact it is for. */
interface ContactNoteSave extends NoteSave {
  organizationId: string | null;
  contactId: string;
}

/** `changed`: the stored note is none of `bases`, so nothing was written. */
export type NoteSaveOutcome = 'saved' | 'changed';

/** How often one note save is sent again when only something else of the contact moved. */
const NOTE_SAVE_ATTEMPTS = 3;

const sameNote = (left: string | null, right: string | null): boolean =>
  (left ?? '').trim() === (right ?? '').trim();

/**
 * Save a contact's private note without ever writing over someone else's (Round 5 bug 8):
 * each send names the contact's version. The version also moves for a tag, a property or
 * a new message, so a refused save reads the contact again — the same note goes once more
 * on the new version, another note answers `changed`. The save itself names its contact and
 * organization: the last text of a contact is saved as the page already shows another.
 */
export function useSaveNote() {
  const queryClient = useQueryClient();
  return useAppMutation({
    mutationFn: async ({
      organizationId,
      contactId,
      note,
      bases,
      isUnsure,
    }: ContactNoteSave): Promise<NoteSaveOutcome> => {
      const contactKey = audienceQueryKeys.contact(organizationId, contactId);
      const store = (contact: ContactDetail) => {
        queryClient.setQueryData(contactKey, contact);
        return contact;
      };
      let contact =
        (isUnsure ? undefined : queryClient.getQueryData<ContactDetail>(contactKey)) ??
        store(await api.getContact(contactId));
      for (let attempt = 1; ; attempt += 1) {
        if (sameNote(contact.note, note)) return 'saved';
        const { note: current } = contact;
        if (!bases.some((base) => sameNote(current, base))) return 'changed';
        try {
          const patch = { note, expected_updated_at: contact.updated_at };
          const saved = await api.updateContact(contactId, patch);
          // A read asked before this save would put the old note back over it.
          await queryClient.cancelQueries({ queryKey: contactKey });
          store(saved);
          return 'saved';
        } catch (error) {
          if (!isRecordChanged(error) || attempt === NOTE_SAVE_ATTEMPTS) throw error;
          contact = store(await api.getContact(contactId));
        }
      }
    },
  });
}

/** Erase one contact — run only once the Undo window has closed (D34). */
export function useDeleteContact(accountId: string | null) {
  return useAppMutation({
    mutationFn: (contactId: string) => api.deleteContact(contactId),
    invalidateKeys: useContactWriteKeys(accountId),
  });
}
