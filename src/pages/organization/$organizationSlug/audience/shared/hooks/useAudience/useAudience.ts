import { useQueryClient } from '@tanstack/react-query';

import i18n from '@/lib/i18n/i18n.ts';
import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useCursorList } from '@/shared/hooks/useCursorList/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import * as api from '../../audience-api.ts';
import type {
  Contact,
  ContactTag,
  PropertyType,
  TagColor,
} from '../../audience-contracts.ts';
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
function useContactWriteKeys(accountId: string | null) {
  const organizationId = useOrganizationId();
  return [
    audienceQueryKeys.lists(organizationId, accountId),
    audienceQueryKeys.tags(organizationId, accountId),
    audienceQueryKeys.contacts(organizationId),
  ];
}

/** Add or remove one tag on the selected contacts (a queued job). */
export function useBulkTag(accountId: string | null) {
  return useAppMutation({
    mutationFn: (
      vars: {
        action: 'add_tag' | 'remove_tag';
        tag: string;
        selection: api.ContactSelection;
      },
      action,
    ) =>
      api.bulkTag(
        accountId ?? '',
        vars.action,
        vars.tag,
        vars.selection,
        action.idempotencyKey,
      ),
    invalidateKeys: useContactWriteKeys(accountId),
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
  });
}

/**
 * Erase the selected contacts. meepzo-be cannot undo it, so the caller runs
 * this only once the 7,000ms Undo window has closed (D34); the toast is the
 * deferred commit's.
 */
export function useBulkDelete(accountId: string | null) {
  return useAppMutation({
    mutationFn: (selection: api.ContactSelection, action) =>
      api.bulkDelete(accountId ?? '', selection, action.idempotencyKey),
    invalidateKeys: useContactWriteKeys(accountId),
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
 * (meepzo-be builds it in the background; audience.md's sync CSV is the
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

/*
 * A tag without a catalog id (one written straight onto contacts) is changed
 * through the contacts' bulk tag job instead — REPLACE_WITH_API: the
 * contact-tags PATCH / merge / DELETE routes once every tag has an id.
 */

/** Move every contact from one tag to another: add the new, then drop the old. */
async function moveTag(accountId: string, from: string, to: string, key: string) {
  await api.bulkTag(accountId, 'add_tag', to, api.tagFilter(from), `${key}-add`);
  await api.bulkTag(accountId, 'remove_tag', from, api.tagFilter(from), `${key}-remove`);
}

/** Rename or recolour one tag. */
export function useUpdateTag(accountId: string | null) {
  return useAppMutation({
    mutationFn: async (
      vars: { tag: ContactTag; name?: string; color?: TagColor },
      action,
    ) => {
      if (vars.tag.id) {
        await api.updateContactTag(vars.tag.id, {
          ...(vars.name ? { name: vars.name } : {}),
          ...(vars.color ? { color: vars.color } : {}),
        });
        return;
      }
      if (vars.color) api.setLocalTagColor(accountId ?? '', vars.tag.tag, vars.color);
      if (vars.name) {
        await moveTag(accountId ?? '', vars.tag.tag, vars.name, action.idempotencyKey);
        if (vars.tag.color)
          api.setLocalTagColor(accountId ?? '', vars.name, vars.tag.color);
      }
    },
    invalidateKeys: useContactWriteKeys(accountId),
    successMessage: (_data, vars) =>
      vars.name
        ? t(AUDIENCE_KEYS.toast.renamed, { from: vars.tag.tag, to: vars.name })
        : t(AUDIENCE_KEYS.toast.recoloured, { tag: vars.tag.tag }),
  });
}

/** Merge one tag into another. */
export function useMergeTag(accountId: string | null) {
  return useAppMutation({
    mutationFn: async (vars: { from: ContactTag; into: ContactTag }, action) => {
      if (vars.from.id && vars.into.id) {
        await api.mergeContactTags([vars.from.id], vars.into.id);
        return;
      }
      await moveTag(accountId ?? '', vars.from.tag, vars.into.tag, action.idempotencyKey);
    },
    invalidateKeys: useContactWriteKeys(accountId),
    successMessage: (_data, vars) =>
      t(AUDIENCE_KEYS.toast.merged, { from: vars.from.tag, to: vars.into.tag }),
  });
}

/** Delete one tag (it comes off every contact). */
export function useDeleteTag(accountId: string | null) {
  return useAppMutation({
    mutationFn: async (tag: ContactTag, action) => {
      if (tag.id) {
        await api.deleteContactTag(tag.id);
        return;
      }
      await api.bulkTag(
        accountId ?? '',
        'remove_tag',
        tag.tag,
        api.tagFilter(tag.tag),
        action.idempotencyKey,
      );
    },
    invalidateKeys: useContactWriteKeys(accountId),
    successMessage: (_data, tag) => t(AUDIENCE_KEYS.toast.tagDeleted, { tag: tag.tag }),
  });
}

/**
 * Add an empty tag. REPLACE_WITH_API: POST /api/v1/app/contact-tags — the
 * fixture puts it in this tab's tag cache until a contact has it.
 */
export function useCreateTag(accountId: string | null) {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  return useAppMutation({
    mutationFn: (vars: { name: string; color: TagColor }) =>
      api.createContactTag(vars.name, vars.color),
    onSuccess: (tag) => {
      queryClient.setQueryData<ContactTag[]>(
        audienceQueryKeys.tags(organizationId, accountId),
        (previous = []) =>
          previous.some((current) => current.tag === tag.tag)
            ? previous
            : [...previous, tag],
      );
    },
    successMessage: (tag) => t(AUDIENCE_KEYS.toast.tagAdded, { tag: tag.tag }),
  });
}

/** `text` with every run of other characters as one `_`, no `_` at either end. */
function snake(text: string): string {
  const words = text
    .toLowerCase()
    .split(/[^a-z0-9]/)
    .filter(Boolean);
  return words.join('_');
}

/** A label as a property key: lowercase letters, digits and `_`, starting with a letter. */
export function propertyKeyOf(label: string): string {
  const slug = snake(label.normalize('NFKD'));
  const start = slug.search(/[a-z]/);
  const key = start === -1 ? '' : slug.slice(start).slice(0, 40);
  return key.endsWith('_') ? key.slice(0, -1) || 'property' : key || 'property';
}

/** A comma-separated options line as `one_of` options (value = its key form). */
export function propertyOptionsOf(line: string): { value: string; label: string }[] {
  const seen = new Set<string>();
  const options: { value: string; label: string }[] = [];
  for (const part of line.split(',')) {
    const label = part.trim();
    const value = snake(label).slice(0, 40);
    if (!value || seen.has(value)) continue;
    seen.add(value);
    options.push({ value, label: label.slice(0, 50) });
  }
  return options;
}

/** Create a custom property; it becomes a column, switched on. */
export function useCreateProperty(accountId: string | null) {
  const organizationId = useOrganizationId();
  return useAppMutation({
    mutationFn: (vars: { label: string; type: PropertyType; options: string }) =>
      api.createContactProperty({
        channelAccountId: accountId ?? '',
        key: propertyKeyOf(vars.label),
        label: vars.label,
        type: vars.type,
        options: vars.type === 'one_of' ? propertyOptionsOf(vars.options) : undefined,
      }),
    invalidateKeys: [audienceQueryKeys.properties(organizationId, accountId)],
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

/** Erase one contact — run only once the Undo window has closed (D34). */
export function useDeleteContact(accountId: string | null) {
  return useAppMutation({
    mutationFn: (contactId: string) => api.deleteContact(contactId),
    invalidateKeys: useContactWriteKeys(accountId),
  });
}
