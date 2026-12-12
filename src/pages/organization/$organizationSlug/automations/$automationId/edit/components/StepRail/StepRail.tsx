import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  Camera,
  Compass,
  Hash,
  ImageIcon,
  Mail,
  MessageCircle,
  ScrollText,
  Send,
  Sparkles,
  Tag,
  UserPlus,
} from '@/shared/icons/index.ts';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import type { BuilderStep } from '../../edit.rail.ts';

const STEP_ICON: Record<BuilderStep, typeof Tag> = {
  where: ImageIcon,
  story: Camera,
  keywords: Hash,
  questions: ScrollText,
  refCode: Compass,
  // Stand-ins until the icon barrel exports `MessageSquareReply` and `Hand` (lead patch).
  publicReply: MessageCircle,
  hello: Sparkles,
  follow: UserPlus,
  collect: Mail,
  messages: Send,
  tags: Tag,
};

export interface StepRailProps {
  steps: readonly BuilderStep[];
  /** The section in view (scroll-spy), lit on the rail. */
  current: BuilderStep | null;
  /** Steps with a go-live problem wear a dot. */
  flagged: ReadonlySet<string>;
  onJump: (step: BuilderStep) => void;
}

/**
 * The jump rail under the header (H:3801 `data-fw-steps`): one round button per section the
 * trigger shows (D38), joined by short lines; the section in view is lit, a click scrolls to it.
 */
export function StepRail({ steps, current, flagged, onJump }: StepRailProps) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <nav
      aria-label={t(KEYS.railAria)}
      className="border-border flex [scrollbar-width:none] items-center gap-1.5 overflow-x-auto border-b pt-5.5 pb-4"
    >
      {steps.map((step, index) => {
        const Icon = STEP_ICON[step];
        const label = t(KEYS.step(step));
        const isCurrent = step === current;
        return (
          <span key={step} className="flex flex-none items-center gap-1.5">
            {index > 0 ? (
              <span aria-hidden className="bg-border h-0.5 w-3 rounded-xs" />
            ) : null}
            <button
              type="button"
              data-testid={IDS.step(step)}
              data-slot="icon-button"
              aria-label={label}
              aria-current={isCurrent ? 'step' : undefined}
              title={label}
              onClick={() => onJump(step)}
              className={cn(
                'relative flex size-9 items-center justify-center rounded-xl border transition-colors duration-150',
                isCurrent
                  ? 'bg-tone-butter text-tone-butter-foreground border-hard'
                  : 'bg-card text-muted-foreground hover:text-foreground hover:border-foreground',
              )}
            >
              <Icon aria-hidden className="size-4" />
              {flagged.has(step) ? (
                <span
                  aria-hidden
                  data-slot="pill"
                  className="bg-destructive ring-card absolute -end-0.5 -top-0.5 size-2 rounded-full ring-2"
                />
              ) : null}
            </button>
          </span>
        );
      })}
    </nav>
  );
}
