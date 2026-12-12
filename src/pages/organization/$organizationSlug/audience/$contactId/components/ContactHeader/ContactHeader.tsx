import { useTranslation } from 'react-i18next';

import { toneForLabel } from '@/shared/app/app-tone-label.ts';
import { PersonAvatar } from '@/shared/components/Cells/PersonAvatar/index.ts';
import { personInitials } from '@/shared/components/Cells/PersonAvatar/person-name.ts';
import { ResponsiveDrawerTitle } from '@/shared/components/ResponsiveDrawer/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import type { ContactDetail } from '../../../shared/audience-contracts.ts';

/**
 * The drawer's head (contact-detail.md › Header): the 48px avatar, the handle
 * as the drawer's title, and "{Name} · {N} followers".
 */
export function ContactHeader({
  contact,
  handle,
}: {
  contact: ContactDetail;
  handle: string;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const { formatNumber } = useLocaleFormat();
  const parts = [
    contact.username ? contact.full_name : null,
    contact.followers_count === null
      ? null
      : t(AUDIENCE_KEYS.contact.followers, {
          count: contact.followers_count,
          formattedCount: formatNumber(contact.followers_count, { notation: 'compact' }),
        }),
  ].filter(Boolean);
  return (
    <div className="flex min-w-0 items-center gap-3 pe-10">
      <PersonAvatar
        initials={personInitials(contact.full_name ?? contact.username ?? '?')}
        tone={toneForLabel(contact.id)}
        size="card"
        src={contact.profile_picture_url}
      />
      <div className="min-w-0">
        <ResponsiveDrawerTitle className="font-heading truncate text-xl font-extrabold">
          {handle}
        </ResponsiveDrawerTitle>
        {parts.length > 0 ? (
          <p className="text-muted-foreground text-body truncate">{parts.join(' · ')}</p>
        ) : null}
      </div>
    </div>
  );
}
