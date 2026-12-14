import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { Mail, Phone, Zap } from '@/shared/icons/index.ts';

import { tagToneMap, toneOfTag } from '../../../../shared/tag-tones.ts';
import { INBOX_KEYS, INBOX_NS, INBOX_TEST_IDS } from '../../../inbox.constants.ts';
import {
  useConversationContact,
  useTagColors,
} from '../../../shared/hooks/useInbox/index.ts';

/**
 * The contact strip under the thread header (inbox.md › Contact strip): the
 * contact's tag chips, email (or phone, or "Not shared") and "Came from
 * {automation}". One wrapping row; two lines on phones. Nothing shows until
 * the contact has loaded, and a failed load leaves the strip out.
 */
export function ContactStrip({
  contactId,
  accountId,
}: {
  contactId: string;
  accountId: string;
}) {
  const { t } = useTranslation(INBOX_NS);
  const contact = useConversationContact(contactId).data;
  const tagColors = useTagColors(accountId).data;
  const tagTones = useMemo(() => tagToneMap(tagColors ?? []), [tagColors]);
  if (!contact) return null;
  const reach = contact.email ?? contact.phone;
  const ReachIcon = contact.email ? Mail : Phone;
  return (
    <fieldset
      aria-label={t(INBOX_KEYS.strip.label)}
      data-testid={INBOX_TEST_IDS.strip}
      className="border-border text-caption m-0 flex min-w-0 flex-none flex-wrap items-center gap-x-3 gap-y-1.5 border-x-0 border-t-0 border-b px-4 py-2"
    >
      {contact.tags.length > 0 ? (
        <span className="flex flex-wrap items-center gap-1.5">
          {contact.tags.map((tag) => (
            <span
              key={tag}
              data-slot="pill"
              className={cn(
                'inline-flex h-5.5 max-w-32 items-center rounded-full px-2 font-semibold',
                TONE_CLASSES[toneOfTag(tagTones, tag)].surface,
              )}
            >
              <span className="truncate">{tag}</span>
            </span>
          ))}
        </span>
      ) : null}
      <span
        className={cn(
          'flex min-w-0 items-center gap-1.5',
          reach ? 'text-foreground font-medium' : 'text-muted-foreground',
        )}
      >
        <ReachIcon className="size-3.5 flex-none" aria-hidden />
        <span className="max-w-56 truncate">
          {reach ?? t(INBOX_KEYS.strip.notShared)}
        </span>
      </span>
      <span className="text-muted-foreground flex min-w-0 items-center gap-1.5 max-md:basis-full">
        <Zap className="size-3.5 flex-none" aria-hidden />
        <span className="truncate">
          {t(INBOX_KEYS.strip.cameFrom, {
            flow: contact.first_automation?.name ?? t(INBOX_KEYS.strip.cameFromFallback),
          })}
        </span>
      </span>
    </fieldset>
  );
}
