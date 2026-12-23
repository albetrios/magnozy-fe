import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Skeleton } from '@/shared/components/ui/skeleton.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { MessageCircle, Send, Target, Zap } from '@/shared/icons/index.ts';

import { AUTOMATIONS_KEYS as KEYS, AUTOMATIONS_NS } from '../../automations.constants.ts';

/** Props for the automations hero: live count, run count, the account handle and followers. */
export interface AutomationsHeroProps {
  /** The automations that answer: live and not stopped. */
  live: number;
  /** The live automations that are stopped; named only when there are any. */
  stopped?: number;
  runs: number;
  /** `@handle`, or `null` before an account is connected. */
  handle: string | null;
  /** The account's follower count, when Instagram shares it. */
  followers?: number | null;
  /** The list is still loading: the headline is a placeholder, never "No automations". */
  loading?: boolean;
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
 * The list's status sentence (automations.md › Hero): "{n} automations are answering for you.
 * {runs} runs so far." — and, between the two, how many are stopped (#32) — with two tilted highlight marks, a sub line, and four decorative stickers
 * that bob in a 340×210 box on the right from `md` up (aria-hidden). The sub line names the
 * follower count when Instagram shares it, else the no-insights wording.
 */
export function AutomationsHero({
  live,
  stopped = 0,
  runs,
  handle,
  followers = null,
  loading = false,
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
  const answering = () => {
    if (live > 0) return t(KEYS.hero.lineAnswering, { count: live });
    // One that is stopped has been live: "yet" would be wrong.
    return t(stopped > 0 ? KEYS.hero.lineNoneAnswering : KEYS.hero.lineNoneLive);
  };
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
              <mark className={cn(mark, 'bg-tone-mint -rotate-[1.4deg]')}>
                {live > 0 ? t(KEYS.hero.live, { count: live }) : t(KEYS.hero.noneLive)}
              </mark>{' '}
              {answering()}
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
