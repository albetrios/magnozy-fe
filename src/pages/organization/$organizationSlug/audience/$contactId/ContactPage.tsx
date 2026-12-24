import { useParams, useRouter } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { PanelSkeleton } from '@/shared/components/PanelSkeleton/index.ts';
import {
  ResponsiveDrawer,
  ResponsiveDrawerBody,
  ResponsiveDrawerContent,
  ResponsiveDrawerHeader,
  ResponsiveDrawerTitle,
} from '@/shared/components/ResponsiveDrawer/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import { Label } from '@/shared/components/ui/label.tsx';
import { Switch } from '@/shared/components/ui/switch.tsx';
import { isNotFound } from '@/shared/errors/HttpError.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import {
  CONTENT_FADE_IN_CLASS,
  useShowAfter,
} from '@/shared/hooks/useShowAfter/index.ts';
import { Lock } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

import { tagToneMap } from '../../shared/tag-tones.ts';
import { AUDIENCE_KEYS, AUDIENCE_NS } from '../audience.constants.ts';
import { audienceSearchString } from '../audience.search.ts';
import { CreatePropertyDialog } from '../components/CreatePropertyDialog/index.ts';
import type { ContactDetail } from '../shared/audience-contracts.ts';
import { audienceHref, inboxConversationHref } from '../shared/audience-links.ts';
import {
  useContact,
  useContactProperties,
  useContactTags,
  useCreateProperty,
  useSaveNote,
  useUpdateContact,
} from '../shared/hooks/useAudience/index.ts';
import { useAudienceActions } from '../shared/hooks/useAudienceActions/index.ts';
import { useAudienceSearch } from '../shared/hooks/useAudienceSearch/index.ts';
import { ContactActions } from './components/ContactActions/index.ts';
import { ContactActivity } from './components/ContactActivity/index.ts';
import { ContactDetails } from './components/ContactDetails/index.ts';
import { ContactHeader } from './components/ContactHeader/index.ts';
import { ContactNote } from './components/ContactNote/index.ts';
import { ContactProperties } from './components/ContactProperties/index.ts';
import { ContactTags } from './components/ContactTags/index.ts';
import { CONTACT_TEST_IDS } from './contact-id.constants.ts';

const KEYS = AUDIENCE_KEYS.contact;

/** `@username`, else the full name. */
function handleOf(contact: Pick<ContactDetail, 'username' | 'full_name'>): string {
  if (contact.username) return `@${contact.username}`;
  return contact.full_name ?? '';
}

/** The drawer's sections for a loaded contact. */
function ContactBody({
  contact,
  onClose,
}: {
  contact: ContactDetail;
  onClose: () => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const params: Record<string, string | undefined> = useParams({ strict: false });
  const router = useRouter();
  const canWrite = useCan({ permission: 'contact:update' });
  const canDelete = useCan({ permission: 'contact:delete' });
  const actions = useAudienceActions();
  const fallbackAccount = useChannelAccounts().current?.id ?? null;
  const accountId = actions?.accountId ?? fallbackAccount;
  const tagsQuery = useContactTags(accountId);
  const tagTones = useMemo(() => tagToneMap(tagsQuery.data ?? []), [tagsQuery.data]);
  const properties = useContactProperties(accountId).data ?? [];
  const update = useUpdateContact(contact.id, accountId);
  const organizationId = useOrganizationId();
  const saveNote = useSaveNote();
  const handle = handleOf(contact);
  const conversation = contact.instagram_conversation;
  const createProperty = useCreateProperty(accountId);
  const [propertyOpen, setPropertyOpen] = useState(false);

  return (
    <div className="flex flex-col gap-3.5">
      {canWrite ? null : (
        <p className="bg-muted text-muted-foreground text-caption flex items-center gap-2 rounded-xl px-3 py-2">
          <Lock aria-hidden className="size-3.5 flex-none" />
          {t(KEYS.viewer)}
        </p>
      )}
      <ContactDetails contact={contact} />
      {/* The prototype has no per-contact pause (Take in the Inbox is how a chat
          stops the automations). A contact paused elsewhere (the API) still shows
          the line here, with the switch that lets automations message them again. */}
      {contact.is_automations_paused ? (
        <div className="flex items-center justify-between gap-3 px-1">
          <Label htmlFor="contact-paused" className="text-body font-normal">
            {t(KEYS.paused.on)}
          </Label>
          <Switch
            id="contact-paused"
            checked={false}
            disabled={!canWrite || update.isPending}
            title={t(KEYS.paused.label)}
            data-testid={CONTACT_TEST_IDS.paused}
            onCheckedChange={(checked) => {
              if (checked) update.mutate({ is_automations_paused: false });
            }}
          />
        </div>
      ) : null}
      <ContactTags
        tags={contact.tags}
        tagTones={tagTones}
        canWrite={canWrite}
        busy={update.isPending}
        onAdd={(tag) => update.mutate({ add_tags: [tag] })}
        onRemove={(tag) => update.mutate({ remove_tags: [tag] })}
      />
      <ContactProperties
        properties={properties}
        values={contact.properties}
        canWrite={canWrite}
        onSave={(key, value) => update.mutate({ properties: { [key]: value } })}
        onCreate={() => setPropertyOpen(true)}
      />
      <ContactActivity contact={contact} />
      <ContactNote
        // One box per contact: a text typed for one is never saved on another.
        key={contact.id}
        note={contact.note}
        canWrite={canWrite}
        saving={saveNote.isPending}
        onSave={(save) =>
          saveNote.mutateAsync({ ...save, organizationId, contactId: contact.id })
        }
      />
      <ContactActions
        handle={handle}
        hasChat={conversation !== null}
        canDelete={canDelete && actions !== null}
        onOpenChat={() => {
          if (!conversation) return;
          void router.navigate({
            href: inboxConversationHref(params.organizationSlug ?? '', conversation.id),
          });
        }}
        onDelete={() => {
          actions?.removeContact({ id: contact.id, handle });
          onClose();
        }}
      />
      {canWrite ? (
        <CreatePropertyDialog
          open={propertyOpen}
          onOpenChange={setPropertyOpen}
          busy={createProperty.isPending}
          onSubmit={(values) => createProperty.mutateAsync(values)}
        />
      ) : null}
    </div>
  );
}

/**
 * One contact (contact-detail.md) as a URL-driven drawer over the audience
 * table: a right drawer from 768px (260ms), a 76dvh sheet that drags to the
 * full height below. Closing goes back to the table with its search. A
 * contact that is gone closes the drawer with a toast.
 */
export function ContactPage() {
  const { t } = useTranslation(AUDIENCE_NS);
  const params: Record<string, string | undefined> = useParams({ strict: false });
  const contactId = params.contactId ?? '';
  const router = useRouter();
  const { search } = useAudienceSearch();
  const query = useContact(contactId);
  const contact = query.data;
  const close = () =>
    void router.navigate({
      href: audienceHref(params.organizationSlug ?? '', audienceSearchString(search)),
    });
  const missing = query.isError && isNotFound(query.error);
  useEffect(() => {
    if (!missing) return;
    notify.info(t(KEYS.missing));
    void router.navigate({
      href: audienceHref(params.organizationSlug ?? '', audienceSearchString(search)),
      replace: true,
    });
  }, [missing, params.organizationSlug, router, search, t]);

  const handle = contact ? handleOf(contact) : '';
  // A fast load never draws the skeleton; a slow one draws it after 200ms, and the contact
  // then fades in where it stood (the drawer itself never re-opens).
  const showSkeleton = useShowAfter();
  const [waitedForContact] = useState(() => contact === undefined);
  let body = showSkeleton ? <PanelSkeleton /> : null;
  if (contact) body = <ContactBody contact={contact} onClose={close} />;
  else if (query.isError && !missing) {
    body = (
      <RetryError
        message={t(KEYS.error)}
        onRetry={() => void query.refetch()}
        isRetrying={query.isFetching}
      />
    );
  }

  return (
    <ResponsiveDrawer
      open
      onOpenChange={(next) => {
        if (!next) close();
      }}
    >
      <ResponsiveDrawerContent
        // The loaded header draws its own bordered × (prototype); until then, the drawer's.
        closeLabel={contact ? undefined : t(KEYS.close)}
        aria-label={handle ? t(KEYS.aria, { handle }) : undefined}
        data-testid={CONTACT_TEST_IDS.page}
        // Focus the sheet itself, not its first control (the copy button lit
        // its focus ring on open); Tab still starts inside it.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus();
        }}
        className="sm:max-w-115 md:inset-y-4 md:end-4 md:h-auto md:w-[calc(100%-2rem)] md:overflow-hidden md:rounded-2xl md:border"
      >
        {/* A hairline under the header on both frames (prototype `data-fw-dethead`). */}
        <ResponsiveDrawerHeader className="border-border border-b">
          {contact ? (
            <ContactHeader contact={contact} handle={handle} onClose={close} />
          ) : (
            <ResponsiveDrawerTitle className="sr-only">
              {t(AUDIENCE_KEYS.title)}
            </ResponsiveDrawerTitle>
          )}
        </ResponsiveDrawerHeader>
        <ResponsiveDrawerBody
          className={cn(
            // The prototype's paper body (`data-fw-cdbody`) under white section cards.
            'bg-background p-4 pb-6',
            contact && waitedForContact && CONTENT_FADE_IN_CLASS,
          )}
        >
          {body}
        </ResponsiveDrawerBody>
      </ResponsiveDrawerContent>
    </ResponsiveDrawer>
  );
}
