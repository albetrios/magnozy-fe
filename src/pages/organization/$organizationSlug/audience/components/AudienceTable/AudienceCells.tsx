import type { TFunction } from 'i18next';

import type { Tone } from '@/shared/api/app/app-schema.ts';
import { toneForLabel } from '@/shared/app/app-tone-label.ts';
import { PersonAvatar } from '@/shared/components/Cells/PersonAvatar/index.ts';
import { personInitials } from '@/shared/components/Cells/PersonAvatar/person-name.ts';
import { TonePill } from '@/shared/components/Cells/TonePill/index.ts';
import { Mail, Phone } from '@/shared/icons/index.ts';

import { AUDIENCE_KEYS } from '../../audience.constants.ts';
import type { Contact } from '../../shared/audience-contracts.ts';
import { toneOfTag } from '../../shared/audience-tags.ts';
import { TagChip } from '../../shared/components/TagChip/index.ts';

const CELLS = AUDIENCE_KEYS.cells;

/** A quiet value: "Not shared", "None", "Not set". */
export function Faint({ text }: { text: string }) {
  return <span className="text-muted-foreground">{text}</span>;
}

/** The contact cell: avatar, handle, display name. */
export function ContactCell({ contact }: { contact: Contact }) {
  const handle = contact.username ? `@${contact.username}` : (contact.full_name ?? '');
  return (
    <div className="flex min-w-0 items-center gap-3">
      <PersonAvatar
        initials={personInitials(contact.full_name ?? contact.username ?? '?')}
        tone={toneForLabel(contact.id)}
        size="cell"
        src={contact.profile_picture_url}
      />
      <div className="min-w-0">
        <p className="truncate font-semibold">{handle}</p>
        {contact.full_name && contact.username ? (
          <p className="text-muted-foreground text-caption truncate">
            {contact.full_name}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** Email and phone, one line each, or "Not shared". */
export function InfoCell({ contact, t }: { contact: Contact; t: TFunction }) {
  if (!(contact.email || contact.phone)) return <Faint text={t(CELLS.notShared)} />;
  return (
    <div className="text-caption flex min-w-0 flex-col">
      {contact.email ? (
        <span className="flex items-center gap-1.5 truncate">
          <Mail aria-hidden className="size-3.5 flex-none" />
          <span className="truncate">{contact.email}</span>
        </span>
      ) : null}
      {contact.phone ? (
        <span className="flex items-center gap-1.5 truncate">
          <Phone aria-hidden className="size-3.5 flex-none" />
          <span className="truncate">{contact.phone}</span>
        </span>
      ) : null}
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
  if (contact.tags.length === 0) return <Faint text={t(CELLS.none)} />;
  const rest = contact.tags.slice(2);
  return (
    <div className="flex min-w-0 items-center gap-1">
      {contact.tags.slice(0, 2).map((tag) => (
        <TagChip key={tag} tag={tag} tone={toneOfTag(tagTones, tag)} />
      ))}
      {rest.length > 0 ? (
        <span title={rest.join(', ')}>
          <TonePill tone="neutral" size="sm">
            {t(CELLS.more, { count: rest.length })}
          </TonePill>
        </span>
      ) : null}
    </div>
  );
}
