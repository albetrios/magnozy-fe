import { Link } from '@tanstack/react-router';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Skeleton } from '@/shared/components/ui/skeleton.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { MessageCircle, Play, Send, Target, Zap } from '@/shared/icons/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS as IDS,
} from '../../automations.constants.ts';

/**
 * Props for the automations hero: answering, stopped and held-back counts, run count, the account handle, its
 * pause and followers.
 */
export interface AutomationsHeroProps {
  /** The automations that answer now: live, not stopped and not held back. */
  live: number;
  /** The live automations that are stopped; named only when there are any. */
  stopped?: number;
  /** The live automations held back by their dates or the paused account. */
  heldBack?: number;
  runs: number;
  /** `@handle`, or `null` before an account is connected. */
  handle: string | null;
  /** The account's follower count, when Instagram shares it. */
  followers?: number | null;
  /** The list is still loading: the headline is a placeholder, never "No automations". */
  loading?: boolean;
  /** The account is paused in Settings (AU-S1): which one, and whether this member may resume it. */
  paused?: { accountId: string; canResume: boolean } | null;
}

/**
 * The four stickers, placed as the prototype places them in its 340×210 art box (H:1904):
 * size, spot, tilt, icon size, corner and a bob that starts at a different point for each.
 */
const FLOAT_TILES = [
  {
    icon: MessageCircle,
    tone: 'bg-tone-lavender',
    spot: 'start-[1.125rem] top-[2.125rem]',
    tile: 'size-28 -rotate-9 rounded-4xl [&_svg]:size-13.5',
    bob: '',
  },
  {
    icon: Target,
    tone: 'bg-tone-blush',
    spot: 'start-[9.25rem] top-1.5',
    tile: 'size-21.5 rotate-8 rounded-3xl [&_svg]:size-10.25',
    bob: '[animation-delay:-1400ms]',
  },
  {
    icon: Send,
    tone: 'bg-tone-mint',
    spot: 'start-[12.875rem] top-24',
    tile: 'size-24.5 -rotate-4 rounded-3xl [&_svg]:size-11',
    bob: '[animation-delay:-2600ms]',
  },
  {
    icon: Zap,
    tone: 'bg-tone-butter',
    spot: 'start-[7.375rem] top-34',
    tile: 'size-13.5 rotate-12 rounded-lg [&_svg]:size-6',
    bob: '[animation-delay:-800ms]',
  },
] as const;

/**
 * Pure: the headline's first sentence, its marked words and the rest — the account's pause first
 * (nothing answers, AU-S1), then how many answer now. "Live yet" only when none has been: one that
 * is stopped, or held back by its dates (AU-L2), is live already.
 */
function answeringSentence(
  t: TFunction,
  {
    live,
    stopped,
    heldBack,
    handle,
    paused,
  }: Pick<AutomationsHeroProps, 'live' | 'handle' | 'paused'> & {
    stopped: number;
    heldBack: number;
  },
): { mark: string; line: string } {
  if (paused) {
    return {
      mark: t(KEYS.hero.paused, { handle }),
      line: t(paused.canResume ? KEYS.hero.linePaused : KEYS.hero.linePausedViewer),
    };
  }
  if (live > 0) {
    return {
      mark: t(KEYS.hero.live, { count: live }),
      line: t(KEYS.hero.lineAnswering, { count: live }),
    };
  }
  const hasLive = stopped + heldBack > 0;
  return {
    mark: t(KEYS.hero.noneLive),
    line: t(hasLive ? KEYS.hero.lineNoneAnswering : KEYS.hero.lineNoneLive),
  };
}

/**
 * The list's status sentence (automations.md › Hero): "{n} automations are answering for you.
 * {runs} runs so far." — and, between the two, how many are stopped (#32), or first that the
 * account is paused, with a link to where it is resumed — with two tilted highlight marks, a sub line, and four decorative stickers
 * that bob in a 340×210 box on the right from `md` up (aria-hidden). The sub line names the
 * follower count when Instagram shares it, else the no-insights wording.
 */
export function AutomationsHero({
  live,
  stopped = 0,
  heldBack = 0,
  runs,
  handle,
  followers = null,
  loading = false,
  paused = null,
}: AutomationsHeroProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const { formatNumber } = useLocaleFormat();
  const mark = 'inline-block rounded-sm px-2 text-inherit';
  const subLine = () => {
    if (!handle) return t(KEYS.hero.subNoAccount);
    if (followers === null) return t(KEYS.hero.sub, { handle });
    return t(KEYS.hero.subFollowers, {
      handle,
      count: followers,
      followers: formatNumber(followers),
    });
  };
  const sentence = answeringSentence(t, { live, stopped, heldBack, handle, paused });
  return (
    <header className="relative mb-2 ps-4 pt-6 md:pt-10 md:pb-1">
      <div className="md:max-w-[min(56.25rem,calc(100%-20.625rem))]">
        <h1
          aria-busy={loading || undefined}
          className="font-heading text-[1.75rem] leading-[1.08] font-extrabold tracking-[-0.045em] text-balance md:text-[3.5rem] md:leading-[1.04]"
        >
          {loading ? (
            <span className="flex flex-col gap-3 py-1">
              <Skeleton className="h-8 w-[min(34rem,90%)] md:h-12" />
              <Skeleton className="h-8 w-[min(22rem,70%)] md:h-12" />
            </span>
          ) : (
            <>
              <mark
                className={cn(
                  mark,
                  '-rotate-[1.4deg]',
                  paused ? 'bg-tone-blush' : 'bg-tone-mint',
                )}
              >
                {sentence.mark}
              </mark>{' '}
              {sentence.line}
              {stopped > 0 ? ` ${t(KEYS.hero.stopped, { count: stopped })}` : null}
            </>
          )}
          {loading ? null : (
            <>
              {' '}
              <mark className={cn(mark, 'bg-tone-butter rotate-[1.1deg]')}>
                {t(KEYS.hero.runs, { count: runs, formatted: formatNumber(runs) })}
              </mark>{' '}
              {t(KEYS.hero.lineRuns)}
            </>
          )}
        </h1>
        <p className="text-muted-foreground mt-3.5 max-w-[32.5rem] text-[0.96875rem] leading-normal">
          {subLine()}
        </p>
        {paused?.canResume ? (
          <Button asChild variant="outline" className="mt-4 min-h-11 font-bold">
            <Link
              to="."
              hash={settingsHash('organization', 'connected-accounts', paused.accountId)}
              search={(prev) => prev}
              data-testid={IDS.resumeAccount}
            >
              <Play aria-hidden />
              {t(KEYS.hero.resume, { handle })}
            </Link>
          </Button>
        ) : null}
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute -end-8.5 top-5.5 hidden h-52.5 w-85 md:block"
      >
        {FLOAT_TILES.map(({ icon: Icon, tone, spot, tile, bob }) => (
          <span
            key={spot}
            className={cn(
              'motion-safe:animate-bob absolute motion-safe:[animation-duration:4600ms]',
              spot,
              bob,
            )}
          >
            <span
              className={cn(
                'text-foreground flex items-center justify-center',
                tone,
                tile,
              )}
            >
              <Icon />
            </span>
          </span>
        ))}
      </div>
    </header>
  );
}
