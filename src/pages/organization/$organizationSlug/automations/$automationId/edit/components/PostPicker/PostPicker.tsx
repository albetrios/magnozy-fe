import { Fragment, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { Check, Copy, ImageIcon, Play } from '@/shared/icons/index.ts';

import { listPickableMedia, type MediaKind, type PickableMedia } from '../../edit.api.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import { tileGradient } from '../../edit.tiles.ts';

type Filter = 'all' | MediaKind;

const FILTERS: readonly { value: Filter; key: string; icon: typeof Play | null }[] = [
  { value: 'all', key: KEYS.whereFilter.all, icon: null },
  { value: 'reel', key: KEYS.whereFilter.reels, icon: Play },
  { value: 'carousel', key: KEYS.whereFilter.carousels, icon: Copy },
  { value: 'photo', key: KEYS.whereFilter.photos, icon: ImageIcon },
];

const KIND_ICON: Record<MediaKind, typeof Play> = {
  reel: Play,
  carousel: Copy,
  photo: ImageIcon,
};

/** Props for the post picker: the picked post's ID and its change handler. */
export interface PostPickerProps {
  value: string;
  onChange: (mediaId: string) => void;
}

/** Pure: a tile's label — "Reel 2" for reels, "Post 3" otherwise. */
function mediaLabelKey(media: PickableMedia) {
  return KEYS.whereMedia(media.kind === 'reel' ? 'reel' : 'post');
}

/**
 * "Pick the post or reel" (the prototype's One post grid): All / Reels / Carousels / Photos
 * and a grid of the account's recent posts; the picked one is ringed with a check.
 */
export function PostPicker({ value, onChange }: PostPickerProps) {
  const { t } = useTranslation(BUILDER_NS);
  const accountId = useChannelAccounts().current?.id ?? null;
  const [filter, setFilter] = useState<Filter>('all');
  const filterName = useId();
  const postName = useId();
  const query = useAppQuery({
    queryKey: ['automations', 'media', accountId],
    queryFn: () => listPickableMedia(accountId ?? ''),
    enabled: accountId !== null,
    notifyOnError: false,
  });
  const media = (query.data ?? []).filter(
    (item) => filter === 'all' || item.kind === filter,
  );

  return (
    <div
      data-testid={IDS.postPicker}
      data-slot="card"
      className="bg-card flex flex-col gap-3 rounded-2xl border p-3"
    >
      <p className="text-muted-foreground font-mono text-[0.6875rem] tracking-[.08em] uppercase">
        {t(KEYS.where.pick)}
      </p>
      <div
        role="radiogroup"
        aria-label={t(KEYS.whereFilter.aria)}
        className="flex flex-wrap gap-1.5"
      >
        {FILTERS.map(({ value: option, key, icon: Icon }) => (
          <Fragment key={option}>
            <input
              id={`${filterName}-${option}`}
              type="radio"
              name={filterName}
              value={option}
              checked={filter === option}
              onChange={() => setFilter(option)}
              className="sr-only"
            />
            <label
              htmlFor={`${filterName}-${option}`}
              data-slot="pill"
              className={cn(
                '[:focus-visible+&]:outline-ring [:focus-visible+&]:outline-2 [:focus-visible+&]:outline-offset-2',
                'relative inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[0.8125rem] font-semibold',
                filter === option
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'hover:bg-muted',
              )}
            >
              {Icon ? <Icon aria-hidden className="size-3.5" /> : null}
              {t(key)}
            </label>
          </Fragment>
        ))}
      </div>
      <div
        role="radiogroup"
        aria-label={t(KEYS.where.pick)}
        className="grid grid-cols-[repeat(auto-fill,minmax(4rem,4.5rem))] gap-2"
      >
        {media.map((item, index) => {
          const Icon = KIND_ICON[item.kind];
          const picked = item.id === value;
          const label = t(mediaLabelKey(item), { n: item.position });
          return (
            <Fragment key={item.id}>
              <input
                id={`${postName}-${item.id}`}
                type="radio"
                name={postName}
                value={item.id}
                checked={picked}
                aria-label={label}
                onChange={() => onChange(item.id)}
                data-testid={IDS.postTile(String(item.position))}
                className="sr-only"
              />
              <label
                htmlFor={`${postName}-${item.id}`}
                className={cn(
                  '[:focus-visible+&]:outline-ring [:focus-visible+&]:outline-2 [:focus-visible+&]:outline-offset-2',
                  'text-background relative flex aspect-square cursor-pointer flex-col justify-between rounded-xl bg-linear-to-br p-1.5 text-start',
                  tileGradient(index),
                  picked && 'ring-primary ring-offset-card ring-2 ring-offset-2',
                )}
              >
                {/* The check badge leads: it is absolute, so the order does not move it. */}
                {picked ? (
                  <span
                    aria-hidden
                    data-slot="pill"
                    className="bg-primary text-primary-foreground absolute end-1 top-1 flex size-5 items-center justify-center rounded-full"
                  >
                    <Check className="size-3" />
                  </span>
                ) : null}
                <Icon aria-hidden className="size-3.5" />
                <span className="font-mono text-[0.625rem]">{label}</span>
              </label>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
