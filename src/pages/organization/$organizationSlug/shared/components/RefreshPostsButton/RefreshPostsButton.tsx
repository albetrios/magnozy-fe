import { type QueryKey, useQueryClient } from '@tanstack/react-query';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { apiErrorReason, notifyError } from '@/shared/errors/errorHandler.ts';
import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { RefreshCw } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  REFRESH_POSTS_KEYS as KEYS,
  REFRESH_POSTS_NS,
  REFRESH_POSTS_TEST_IDS as IDS,
} from './refresh-posts.constants.ts';
import { refreshPosts } from './refresh-posts-api.ts';

/** One toast for every press, so a second answer replaces the first. */
const TOAST_ID = 'refresh-posts';

/** magnozy-be's reasons said in our own words; any other failure keeps the app's usual message. */
const REASON_COPY: Readonly<Record<string, string>> = {
  instagram_not_connected: KEYS.reconnect,
  instagram_unavailable: KEYS.unavailable,
};

/** Props for {@link RefreshPostsButton}. */
export interface RefreshPostsButtonProps {
  /** `cha_…` — the account whose posts are read; `null` while it is not known. */
  accountId: string | null;
  /** The post lists on this screen, read again once the new posts are saved. */
  queryKeys: readonly QueryKey[];
  className?: string;
}

/**
 * "Refresh", with the line that says when to press it: the one way a screen asks Instagram for an
 * account's newest posts. Lists open with the posts magnozy-be has saved, so a post published a
 * minute ago is not there until this is pressed. The button spins until the lists on screen hold
 * the answer; a toast then says how many posts are new, or why Instagram could not be read — the
 * saved posts stay on screen either way.
 */
export function RefreshPostsButton({
  accountId,
  queryKeys,
  className,
}: RefreshPostsButtonProps) {
  const { t } = useTranslation(REFRESH_POSTS_NS);
  const hintId = useId();
  const queryClient = useQueryClient();
  const readListsAgain = () =>
    Promise.all(queryKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
  const refresh = useAppMutation({
    mutationFn: (channelAccountId: string) => refreshPosts(channelAccountId),
    notifyOnError: false, // said below, in this button's own words
    // Awaited, unlike `invalidateKeys`: the job is done when the new posts are on screen.
    onSuccess: async ({ addedCount }) => {
      await readListsAgain();
      notify.success(
        addedCount > 0 ? t(KEYS.added, { count: addedCount }) : t(KEYS.upToDate),
        { id: TOAST_ID },
      );
    },
  });

  const press = () => {
    if (accountId === null) return;
    refresh.mutate(accountId, {
      onError: (error) => {
        const reason = apiErrorReason(error) ?? '';
        const copy = Object.hasOwn(REASON_COPY, reason) ? REASON_COPY[reason] : undefined;
        if (copy) notify.error(t(copy), { id: TOAST_ID });
        else notifyError(error, { id: TOAST_ID });
        // A login Instagram refused: the lists now say so too.
        if (reason === 'instagram_not_connected') void readListsAgain();
      },
    });
  };

  return (
    <div className={cn('flex flex-wrap items-center gap-x-3 gap-y-1.5', className)}>
      <p
        id={hintId}
        data-testid={IDS.hint}
        className="text-muted-foreground min-w-0 flex-[1_1_12rem] text-[0.8125rem]"
      >
        {t(KEYS.hint)}
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={t(KEYS.label)}
        aria-describedby={hintId}
        isLoading={refresh.isPending}
        disabled={accountId === null}
        onClick={press}
        data-testid={IDS.button}
        className="max-md:h-11"
      >
        {refresh.isPending ? null : <RefreshCw aria-hidden />}
        {t(KEYS.action)}
      </Button>
    </div>
  );
}
