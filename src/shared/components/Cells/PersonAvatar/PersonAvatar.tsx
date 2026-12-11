import { useState } from 'react';

import { cn } from '@/lib/utils.ts';
import type { Tone } from '@/shared/api/app/app-schema.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar.tsx';

/**
 * The avatar sizes, named for where they sit, with their initials and presence-dot geometry,
 * from `disc` (16px) to `profile` (64px, the user's own photo in Settings). The sub-scale sizes
 * derive from `--text-xs` so the Type scale axis moves them.
 */
const AVATAR_SIZES = {
  disc: {
    root: 'size-4',
    initials: 'text-[length:calc(var(--text-xs)*7/12)]',
    presence: 'size-2 -end-0.5 -bottom-0.5',
  },
  line: {
    root: 'size-4.5',
    initials: 'text-[length:calc(var(--text-xs)*2/3)]',
    presence: 'size-2 -end-0.5 -bottom-0.5',
  },
  chip: {
    root: 'size-5.5',
    initials: 'text-[length:calc(var(--text-xs)*0.75)]',
    presence: 'size-1.75 -end-px -bottom-px border-[1.5px]',
  },
  list: {
    root: 'size-7',
    initials: 'text-[length:calc(var(--text-xs)*5/6)]',
    presence: 'size-2.5 end-0 bottom-0',
  },
  roster: {
    root: 'size-7.5',
    initials: 'text-tiny',
    presence: 'size-2.5 end-0 bottom-0',
  },
  option: {
    root: 'size-6.5',
    initials: 'text-[length:calc(var(--text-xs)*19/24)]',
    presence: 'size-2.5 -end-0.5 -bottom-0.5',
  },
  cell: {
    root: 'size-8',
    initials: 'text-micro',
    presence: 'size-2.5 end-0 bottom-0',
  },
  header: {
    root: 'size-8.5',
    initials: 'text-caption',
    presence: 'size-2.5 end-0 bottom-0',
  },
  strip: {
    root: 'size-9.5',
    initials: 'text-xs',
    presence: 'size-2.5 end-0 bottom-0',
  },
  field: {
    root: 'size-9',
    initials: 'text-xs',
    presence: 'size-2.5 end-0 bottom-0',
  },
  identity: {
    root: 'size-10',
    initials: 'text-body',
    presence: 'size-3 end-0 bottom-0',
  },
  card: {
    root: 'size-12',
    initials: 'text-title',
    presence: 'size-3 end-px bottom-px',
  },
  profile: {
    root: 'size-16',
    initials: 'text-xl',
    presence: 'size-3.5 end-0.5 bottom-0.5',
  },
} as const;

/** One of the design's avatar sizes: 16, 18, 22, 26, 28, 30, 32, 34, 36, 38, 40, 48 or 64px. */
export type PersonAvatarSize = keyof typeof AVATAR_SIZES;

/**
 * Presence as the dot shows it: a person card's online / offline, and the
 * signed-in user's own Status (online, away, busy — Appendix E: Busy `--k89`).
 */
export type PersonPresence = 'online' | 'offline' | 'away' | 'busy';

const PRESENCE_DOT: Readonly<Record<PersonPresence, string>> = {
  online: 'bg-presence-online',
  offline: 'bg-border-strong',
  away: 'bg-tone-butter-dot',
  busy: 'bg-now-indicator',
};

/** Props for {@link PersonAvatar}: initials, tone, size and the presence dot. */
export interface PersonAvatarProps {
  /** Shown in the disc; derive with `personInitials` when the record has none. */
  initials: string;
  /** The person's tone (`User.tone`). */
  tone: Tone;
  size?: PersonAvatarSize;
  /** Adds the presence dot (person cards, the user's own avatar). */
  presence?: PersonPresence;
  /**
   * The person's photo, over the initials: they show while it loads and if it
   * fails. Decorative like the disc — name it beside the avatar.
   */
  src?: string | null;
  /**
   * A picked person: a 1.5px ring in the tone's edge colour, 2px off the disc
   * (a team filter or a people popover's assignee).
   */
  selected?: boolean;
  className?: string;
}

/**
 * A person's initials in their tone, optionally with a presence dot. Decorative: the name always sits beside it or in screen-reader
 * text, so the disc itself is hidden from assistive technology.
 */
export function PersonAvatar({
  initials,
  tone,
  size = 'cell',
  presence,
  src,
  selected = false,
  className,
}: PersonAvatarProps) {
  const sizing = AVATAR_SIZES[size];
  // The photo that failed to load: its initials stay, until the src changes.
  const [broken, setBroken] = useState<string | null>(null);
  const photo = src && src !== broken ? src : null;
  return (
    <span
      aria-hidden="true"
      data-slot="person-avatar"
      className={cn('relative inline-flex shrink-0', className)}
    >
      <Avatar
        className={cn(
          sizing.root,
          selected && [
            TONE_CLASSES[tone].ring,
            'ring-offset-card ring-[1.5px] ring-offset-2',
          ],
        )}
      >
        <AvatarFallback
          className={cn(TONE_CLASSES[tone].surface, sizing.initials, 'font-semibold')}
        >
          {initials}
        </AvatarFallback>
        {photo ? (
          <img
            src={photo}
            alt=""
            data-testid="person-avatar-photo"
            onError={() => setBroken(photo)}
            className="absolute inset-0 size-full object-cover"
          />
        ) : null}
      </Avatar>
      {presence ? (
        <span
          data-slot="pill"
          data-presence={presence}
          className={cn(
            'border-card absolute rounded-full border-2',
            PRESENCE_DOT[presence],
            sizing.presence,
          )}
        />
      ) : null}
    </span>
  );
}
