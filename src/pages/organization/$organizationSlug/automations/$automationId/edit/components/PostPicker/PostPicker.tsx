import { Fragment, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { useLoadMoreSentinel } from '@/shared/hooks/useLoadMoreSentinel/index.ts';
import { Copy, ImageIcon, Play } from '@/shared/icons/index.ts';

import { RefreshPostsButton } from '../../../../../shared/components/RefreshPostsButton/index.ts';
import type { MediaKind, PickableMedia } from '../../../../shared/account-media.ts';
import { useIsScrolling } from '../../../../shared/hooks/useIsScrolling/index.ts';
import {
  type MediaSource,
  postQueryKeys,
  usePickableMedia,
  usePickedMedia,
} from '../../../../shared/hooks/usePickableMedia/index.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import { mediaLabel, pickedMedia } from './media-picker.model.ts';
import { MediaTile } from './MediaTile.tsx';

type Filter = 'all' | MediaKind;

const FILTERS: readonly { value: Filter; key: string; icon: typeof Play | null }[] = [
  { value: 'all', key: KEYS.whereFilter.all, icon: null },
  { value: 'reel', key: KEYS.whereFilter.reels, icon: Play },
  { value: 'carousel', key: KEYS.whereFilter.carousels, icon: Copy },
  { value: 'photo', key: KEYS.whereFilter.photos, icon: ImageIcon },
];

/** Props for the media picker: the picked post's or story's ID and its change handler. */
export interface PostPickerProps {
  value: string;
  onChange: (mediaId: string) => void;
  /** Posts and reels (default), or live stories. */
  source?: MediaSource;
}

/**
 * "Pick the post or reel" / "Pick the story": the picked one on top, a divider, then every
 * post newest first (the picked one marked there too), 20 at a time with the next page loaded
 * two rows before the end. Each tile shows the real picture in the post's own shape, its kind
 * and its date; resting the pointer (not scrolling past), focus or (i) opens the full post.
 * Posts open from what is saved; Refresh reads the newest ones from Instagram. Stories are read
 * live, so they have no Refresh.
 */
export function PostPicker({ value, onChange, source = 'media' }: PostPickerProps) {
  const { t } = useTranslation(BUILDER_NS);
  const [filter, setFilter] = useState<Filter>('all');
  const filterName = useId();
  const postName = useId();
  const sentinel = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const accountId = useChannelAccounts().current?.id ?? null;
  const list = usePickableMedia(source);
  // The next page starts two rows before the end, so scrolling runs on to the bottom.
  useLoadMoreSentinel(sentinel, list, {
    rootRef: scroller,
    rootMargin: '0px 0px 256px 0px',
  });
  const scrolling = useIsScrolling();
  const stories = source === 'stories';
  const shown = list.rows.filter((item) => filter === 'all' || item.kind === filter);
  // The picked post may be older than the pages loaded so far: it is read by its own ID.
  const found = usePickedMedia(source, value);
  const picked = found ?? pickedMedia(list.rows, value);
  const labelOf = (item: PickableMedia) =>
    mediaLabel(item, list.rows, {
      post: (n) => t(KEYS.whereMedia('post'), { n }),
      reel: (n) => t(KEYS.whereMedia('reel'), { n }),
      story: (n) => t(KEYS.picker.story, { n }),
      unloaded: () => t(KEYS.picker.unloaded),
    });

  return (
    <div
      data-testid={IDS.postPicker}
      data-slot="card"
      className="bg-card flex flex-col gap-3 rounded-lg border p-3"
    >
      {picked ? (
        <div className="flex flex-col gap-2" data-testid={IDS.postPicked}>
          <p className="text-muted-foreground font-mono text-[0.6875rem] tracking-[.08em] uppercase">
            {t(KEYS.picker.selected)}
          </p>
          <div className="flex flex-wrap items-start gap-2 p-1.5">
            <MediaTile
              media={picked}
              label={labelOf(picked)}
              name={`${postName}-picked`}
              picked
              onPick={() => onChange(picked.id)}
              testId={IDS.postTile('picked')}
            />
          </div>
          <hr className="border-border mt-1" />
        </div>
      ) : null}
      <p className="text-muted-foreground font-mono text-[0.6875rem] tracking-[.08em] uppercase">
        {t(stories ? KEYS.picker.allStories : KEYS.picker.all)}
      </p>
      {stories ? null : (
        <>
          <RefreshPostsButton
            accountId={accountId}
            queryKeys={postQueryKeys(accountId)}
          />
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
        </>
      )}
      <div
        role="radiogroup"
        aria-label={t(stories ? KEYS.picker.pickStory : KEYS.where.pick)}
        ref={scroller}
        className="flex max-h-[26rem] flex-wrap content-start items-start gap-2 overflow-y-auto overscroll-contain p-1.5"
      >
        {shown.map((item, index) => (
          <MediaTile
            key={item.id}
            media={item}
            label={labelOf(item)}
            name={postName}
            picked={item.id === value}
            onPick={() => onChange(item.id)}
            testId={IDS.postTile(String(index + 1))}
            scrolling={scrolling}
          />
        ))}
        {list.hasNextPage ? (
          <div
            ref={sentinel}
            data-testid={IDS.postPickerMore}
            className="text-muted-foreground flex min-h-10 basis-full items-center justify-center gap-2 py-2 text-[0.75rem]"
          >
            {list.isFetchingNextPage ? (
              <>
                <Spinner aria-hidden />
                {t(KEYS.picker.loading)}
              </>
            ) : null}
          </div>
        ) : null}
      </div>
      {list.isSuccess && list.rows.length === 0 ? (
        <p className="text-muted-foreground text-[0.8125rem]">
          {t(stories ? KEYS.picker.emptyStories : KEYS.picker.empty)}
        </p>
      ) : null}
      {list.isError ? (
        <button
          type="button"
          onClick={list.refetch}
          className="text-primary self-start text-[0.8125rem] font-semibold"
        >
          {t(KEYS.picker.retry)}
        </button>
      ) : null}
    </div>
  );
}
