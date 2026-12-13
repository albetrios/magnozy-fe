import { useTranslation } from 'react-i18next';

import { toneForLabel } from '@/shared/app/app-tone-label.ts';
import { PersonAvatar } from '@/shared/components/Cells/PersonAvatar/index.ts';
import { personInitials } from '@/shared/components/Cells/PersonAvatar/person-name.ts';
import { ResponsiveDrawerTitle } from '@/shared/components/ResponsiveDrawer/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { X } from '@/shared/icons/index.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import type { ContactDetail } from '../../../shared/audience-contracts.ts';

/**
 * The avatar as a tilted rounded tile, not a disc (the design's contact
 * avatar: `[data-fw-av]` radius 30% — ~14px on 48px — turned -4°).
 */
const AVATAR_TILE =
  '-rotate-3 [&_[data-slot=avatar-fallback]]:rounded-lg [&_[data-slot=avatar]]:rounded-lg';

/**
 * The drawer's head (contact-detail.md › Header): the 48px avatar, the handle
 * as the drawer's title, and "{Name} · {N} followers".
 */
export function ContactHeader({
  contact,
  handle,
  onClose,
}: {
  contact: ContactDetail;
  handle: string;
  /** The phone sheet's × (the desktop drawer brings its own). */
  onClose?: () => void;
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
    <div className="flex w-full min-w-0 flex-1 items-center gap-3 md:pe-10">
      <PersonAvatar
        // One letter in a rounded tile (audience.md › Contact cell).
        initials={personInitials(contact.full_name ?? contact.username ?? '?').slice(
          0,
          1,
        )}
        tone={toneForLabel(contact.id)}
        size="card"
        src={contact.profile_picture_url}
        className={AVATAR_TILE}
      />
      <div className="min-w-0">
        <ResponsiveDrawerTitle className="font-heading truncate text-xl font-extrabold">
          {handle}
        </ResponsiveDrawerTitle>
        {parts.length > 0 ? (
          <p className="text-muted-foreground text-body truncate">{parts.join(' · ')}</p>
        ) : null}
      </div>
      {onClose ? (
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={t(AUDIENCE_KEYS.contact.close)}
          onClick={onClose}
          className="ms-auto flex-none rounded-xl md:hidden"
        >
          <X aria-hidden />
        </Button>
      ) : null}
    </div>
  );
}
