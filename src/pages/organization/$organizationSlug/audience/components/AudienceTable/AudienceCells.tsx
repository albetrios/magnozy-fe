import type { TFunction } from 'i18next';

import { cn } from '@/lib/utils.ts';
import type { Tone } from '@/shared/api/app/app-schema.ts';
import { toneForLabel } from '@/shared/app/app-tone-label.ts';
import { PersonAvatar } from '@/shared/components/Cells/PersonAvatar/index.ts';
import { personInitials } from '@/shared/components/Cells/PersonAvatar/person-name.ts';
import { TonePill } from '@/shared/components/Cells/TonePill/index.ts';
import { Mail, Phone } from '@/shared/icons/index.ts';

import { toneOfTag } from '../../../shared/tag-tones.ts';
import { AUDIENCE_KEYS } from '../../audience.constants.ts';
import type { Contact } from '../../shared/audience-contracts.ts';
import { TagChip } from '../../shared/components/TagChip/index.ts';
import { PhoneSelectBox } from '../PhoneSelect/index.ts';

const CELLS = AUDIENCE_KEYS.cells;

/**
 * The avatar as a rounded tile, not a disc (the design's contact avatar:
 * `[data-fw-av]` radius 30%, ~10px on the 32px cell).
 */
const AVATAR_TILE =
  '[&_[data-slot=avatar-fallback]]:rounded-sm [&_[data-slot=avatar]]:rounded-sm';

/**
 * A phone card's avatar: the prototype's 40px tile (`avm`: radius 12, a 16px
 * heavy initial). The size goes on the inner avatar — `size="cell"` fixes it
 * at 32px, so sizing only the wrapper left the tile small.
 */
const PHONE_AVATAR =
  'max-md:size-10 max-md:[&_[data-slot=avatar]]:size-10 max-md:[&_[data-slot=avatar]]:rounded-md max-md:[&_[data-slot=avatar-fallback]]:rounded-md max-md:[&_[data-slot=avatar-fallback]]:font-heading max-md:[&_[data-slot=avatar-fallback]]:text-base max-md:[&_[data-slot=avatar-fallback]]:font-extrabold';

/** The prototype tilts the phone cards' avatars, alternately 4° and −5°. */
function phoneTilt(id: string): string {
  return (id.codePointAt(id.length - 1) ?? 0) % 2
    ? 'max-md:rotate-4'
    : 'max-md:-rotate-5';
}

/** A quiet value: "Not shared", "None", "Not set". */
export function Faint({ text }: { text: string }) {
  return <span className="text-muted-foreground">{text}</span>;
}

/** The contact cell: avatar, handle, display name. */
export function ContactCell({ contact }: { contact: Contact }) {
  const handle = contact.username ? `@${contact.username}` : (contact.full_name ?? '');
  return (
    <div className="flex min-w-0 items-center gap-3">
      <PhoneSelectBox id={contact.id} />
      <PersonAvatar
        // One letter in a rounded tile (audience.md › Contact cell).
        initials={personInitials(contact.full_name ?? contact.username ?? '?').slice(
          0,
          1,
        )}
        tone={toneForLabel(contact.id)}
        size="cell"
        src={contact.profile_picture_url}
        className={cn(AVATAR_TILE, PHONE_AVATAR, phoneTilt(contact.id))}
      />
      <div className="min-w-0">
        {/* Phone cards: the prototype's 15.5px bold handle over a 13.5px name. */}
        <p className="max-md:text-title truncate font-semibold max-md:font-bold">
          {handle}
        </p>
        {contact.full_name && contact.username ? (
          <p className="text-muted-foreground text-caption max-md:text-field truncate">
            {contact.full_name}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/**
 * A phone card's reach (audience.md › Mobile behaviour): a 26px tile per
 * channel, filled when shared, struck out when not.
 */
function ReachTile({
  shared,
  label,
  icon: Icon,
  tone,
}: {
  shared: boolean;
  label: string;
  icon: typeof Mail;
  tone: string;
}) {
  return (
    <span
      className={cn(
        // Prototype `data-fw-audmico`: a 26px square at 9px radius (rounded-sm, not the
        // 12px rounded-md that reads as a disc), a 1.5px hairline when not shared.
        'relative inline-flex size-6.5 items-center justify-center rounded-sm border-[1.5px]',
        shared ? cn('border-transparent', tone) : 'border-border text-muted-foreground',
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      <span className="sr-only">{label}</span>
      {shared ? null : (
        <span aria-hidden className="bg-muted-foreground absolute h-px w-5 -rotate-45" />
      )}
    </span>
  );
}

/** Phone: the email and phone tiles (both mint when shared, prototype `data-fw-audmico`). */
function ReachTiles({ contact, t }: { contact: Contact; t: TFunction }) {
  return (
    <div className="flex items-center gap-1 md:hidden">
      <ReachTile
        shared={Boolean(contact.email)}
        label={t(contact.email ? CELLS.emailShared : CELLS.emailNotShared)}
        icon={Mail}
        tone="bg-tone-mint text-tone-mint-foreground"
      />
      <ReachTile
        shared={Boolean(contact.phone)}
        label={t(contact.phone ? CELLS.phoneShared : CELLS.phoneNotShared)}
        icon={Phone}
        tone="bg-tone-mint text-tone-mint-foreground"
      />
    </div>
  );
}

/** Email and phone, one line each, or "Not shared"; tiles on a phone card. */
export function InfoCell({ contact, t }: { contact: Contact; t: TFunction }) {
  return (
    <>
      <ReachTiles contact={contact} t={t} />
      <div className="contents max-md:hidden">
        <InfoLines contact={contact} t={t} />
      </div>
    </>
  );
}

/** Email and phone, one line each, or "Not shared". */
function InfoLines({ contact, t }: { contact: Contact; t: TFunction }) {
  if (!(contact.email || contact.phone)) return <Faint text={t(CELLS.notShared)} />;
  // Prototype `data-fw-reach`: both lines whenever one is shared, the missing one "Not shared".
  const lines = [
    { key: 'email', icon: Mail, value: contact.email },
    { key: 'phone', icon: Phone, value: contact.phone },
  ];
  return (
    <div className="text-body flex min-w-0 flex-col gap-0.75">
      {lines.map(({ key, icon: Icon, value }) => (
        <span
          key={key}
          className={cn(
            'flex min-w-0 items-center gap-1.75',
            !value && 'text-muted-foreground',
          )}
        >
          <Icon aria-hidden className="text-muted-foreground size-3.25 flex-none" />
          <span className="truncate">{value ?? t(CELLS.notShared)}</span>
        </span>
      ))}
    </div>
  );
}

/** The first two tags and "+N" (the rest in its title), or "None". */
export function TagsCell({
  contact,
  t,
  tagTones,
}: {
  contact: Contact;
  t: TFunction;
  tagTones: ReadonlyMap<string, Tone>;
}) {
  if (contact.tags.length === 0) {
    return (
      <>
        <span className="max-md:hidden">
          <Faint text={t(CELLS.none)} />
        </span>
        <span className="text-caption md:hidden">
          <Faint text={t(CELLS.noTags)} />
        </span>
      </>
    );
  }
  // Two chips in the table, three on a phone card (audience.md › Cell formats).
  const rest = contact.tags.slice(2);
  const phoneRest = contact.tags.slice(3);
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1">
      {contact.tags.slice(0, 3).map((tag, index) => (
        <TagChip
          key={tag}
          tag={tag}
          tone={toneOfTag(tagTones, tag)}
          className={index === 2 ? 'md:hidden' : undefined}
        />
      ))}
      {rest.length > 0 ? (
        <span title={rest.join(', ')} className="max-md:hidden">
          <TonePill tone="neutral" size="sm">
            {t(CELLS.more, { count: rest.length })}
          </TonePill>
        </span>
      ) : null}
      {phoneRest.length > 0 ? (
        <span title={phoneRest.join(', ')} className="md:hidden">
          <TonePill tone="neutral" size="sm">
            {t(CELLS.more, { count: phoneRest.length })}
          </TonePill>
        </span>
      ) : null}
    </div>
  );
}
