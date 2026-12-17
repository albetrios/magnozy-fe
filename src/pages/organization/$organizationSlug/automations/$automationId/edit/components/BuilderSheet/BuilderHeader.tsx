import type { ReactNode } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { MessageCircle, X } from '@/shared/icons/index.ts';

import type { DisplayStatus } from '../../../../shared/automation-contracts.ts';
import { StatusPill } from '../../../../shared/components/StatusPill/index.ts';
import { COMMENT_TRIGGERS, triggerLook } from '../../../../shared/trigger-catalog.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import { BUILDER_LIMITS, type BuilderValues } from '../../edit.contracts.ts';

/**
 * Props for the builder sheet's header: the status, its status buttons, read-only mode
 * and close.
 */
export interface BuilderHeaderProps {
  /** `null` for a fresh, never-saved draft: the prototype shows no status pill yet. */
  status: DisplayStatus | null;
  /** A live automation that needs attention shows the health pill beside its status. */
  degraded?: boolean;
  /** Status buttons (Go live / Pause, L29) before the close button. */
  actions?: ReactNode;
  /** Viewers read the name but cannot change it (D8). */
  readOnly?: boolean;
  onClose: () => void;
}

/**
 * The editor header: the trigger sticker (tilted −5°, hidden ≤767 as in the prototype), the
 * editable name, the status and health pills, the status actions and the close button.
 */
export function BuilderHeader({
  status,
  degraded = false,
  actions,
  readOnly = false,
  onClose,
}: BuilderHeaderProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { register, control } = useFormContext<BuilderValues>();
  const trigger = useWatch({ control, name: 'triggerType' });
  const look = triggerLook(trigger);
  const tone = look.tone;
  // The prototype's sticker for comment automations is a speech bubble (H:3782), not the post glyph.
  const Icon = COMMENT_TRIGGERS.includes(trigger) ? MessageCircle : look.icon;
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden
        className={cn(
          'flex size-12 flex-none -rotate-5 items-center justify-center rounded-lg max-md:hidden',
          TONE_CLASSES[tone].surface,
        )}
      >
        <Icon className="size-5" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <input
          {...register('name')}
          data-testid={IDS.name}
          readOnly={readOnly}
          // Its own slot, not `input`: the design's name field keeps its 10px corner on every shape.
          data-slot="builder-name"
          aria-label={t(KEYS.header.nameAria)}
          placeholder={t(KEYS.header.namePlaceholder)}
          maxLength={BUILDER_LIMITS.name}
          className="font-heading placeholder:text-muted-foreground/70 hover:bg-muted focus:border-primary focus:bg-card min-h-9.75 min-w-0 truncate rounded-sm border-[1.5px] border-transparent bg-transparent px-2 text-[1.375rem] leading-tight font-extrabold tracking-tight outline-none focus:shadow-[0_0_0_3px_var(--color-accent)] max-md:text-lg"
        />
        <div className="flex items-center gap-2 px-1 empty:hidden">
          {status ? <StatusPill status={status} /> : null}
          {degraded ? (
            <span
              data-slot="pill"
              className="bg-tone-butter text-tone-butter-foreground inline-flex h-6.5 items-center gap-1.5 rounded-full px-2.5 text-xs font-bold whitespace-nowrap"
            >
              <span aria-hidden className="bg-foreground size-1.75 rounded-full" />
              {t(KEYS.health('degraded'))}
            </span>
          ) : null}
        </div>
      </div>
      {actions}
      <button
        type="button"
        onClick={onClose}
        aria-label={t(KEYS.header.close)}
        title={t(KEYS.header.close)}
        data-testid={IDS.close}
        data-slot="icon-button"
        className="text-muted-foreground hover:bg-muted flex size-10 flex-none items-center justify-center rounded-md border max-md:size-11"
      >
        <X aria-hidden className="size-4.5" />
      </button>
    </div>
  );
}
