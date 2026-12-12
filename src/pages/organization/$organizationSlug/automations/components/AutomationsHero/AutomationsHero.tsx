import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { MessageCircle, Send, Target, Zap } from '@/shared/icons/index.ts';

import { AUTOMATIONS_KEYS as KEYS, AUTOMATIONS_NS } from '../../automations.constants.ts';

export interface AutomationsHeroProps {
  live: number;
  runs: number;
  handle: string;
}

const FLOAT_TILES = [
  {
    icon: MessageCircle,
    tone: 'bg-tone-lavender text-tone-lavender-foreground',
    place: 'top-2 end-40 rotate-[-8deg]',
  },
  {
    icon: Target,
    tone: 'bg-tone-blush text-tone-blush-foreground',
    place: 'top-16 end-12 rotate-[6deg]',
  },
  {
    icon: Zap,
    tone: 'bg-tone-butter text-tone-butter-foreground',
    place: 'top-28 end-56 rotate-[4deg]',
  },
  {
    icon: Send,
    tone: 'bg-tone-mint text-tone-mint-foreground',
    place: 'top-36 end-24 rotate-[-5deg]',
  },
] as const;

/**
 * The list's status sentence (automations.md › Hero): "{n} automations are answering for you.
 * {runs} runs so far." with two highlight marks, a sub line, and four decorative tiles that
 * float on the right from `md` up (aria-hidden). The sub line uses the no-insights wording —
 * follower counts are not on the list API.
 */
export function AutomationsHero({ live, runs, handle }: AutomationsHeroProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const { formatNumber } = useLocaleFormat();
  const mark = 'rounded-md px-1.5 box-decoration-clone';
  return (
    <header className="relative mt-4 mb-2 pe-0 md:pe-72">
      <h1 className="font-heading text-[1.75rem] leading-[1.08] font-extrabold tracking-tight text-balance md:text-[3.5rem]">
        {live > 0 ? (
          <>
            <mark className={cn(mark, 'bg-tone-mint text-tone-mint-foreground')}>
              {t(KEYS.hero.live, { count: live })}
            </mark>{' '}
            {t(KEYS.hero.lineAnswering, { count: live })}
          </>
        ) : (
          <>
            <mark className={cn(mark, 'bg-tone-mint text-tone-mint-foreground')}>
              {t(KEYS.hero.noneLive)}
            </mark>{' '}
            {t(KEYS.hero.lineNoneLive)}
          </>
        )}{' '}
        <mark className={cn(mark, 'bg-tone-butter text-tone-butter-foreground')}>
          {t(KEYS.hero.runs, { count: runs, formatted: formatNumber(runs) })}
        </mark>{' '}
        {t(KEYS.hero.lineRuns)}
      </h1>
      <p className="text-muted-foreground mt-3 max-w-xl text-[0.9375rem]">
        {t(KEYS.hero.sub, { handle })}
      </p>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 end-0 hidden w-72 md:block"
      >
        {FLOAT_TILES.map(({ icon: Icon, tone, place }) => (
          <span
            key={place}
            className={cn(
              'border-hard motion-safe:animate-rise absolute flex size-14 items-center justify-center rounded-2xl border-[1.5px] shadow-(--elevation-hard)',
              tone,
              place,
            )}
          >
            <Icon className="size-6" />
          </span>
        ))}
      </div>
    </header>
  );
}
