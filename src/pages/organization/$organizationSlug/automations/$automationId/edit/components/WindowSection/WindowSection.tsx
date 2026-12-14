import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Input } from '@/shared/components/ui/input.tsx';
import { Clock } from '@/shared/icons/index.ts';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import type { BuilderValues } from '../../edit.contracts.ts';
import { windowIssue } from '../../edit.validation.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { Field } from '../Field/index.ts';
import { SectionHint } from '../SectionShell/index.ts';
import { SwitchRow } from '../SwitchRow/index.ts';

/** Props for the date window row: when the sheet opened ("already ended" is judged against it). */
export interface WindowSectionProps {
  now: number;
  /**
   * A row inside the keyword step (the prototype's `jSched.inKw`): a dashed rule above, a
   * muted clock tile and the (i) hint, no card of its own.
   */
  inline?: boolean;
}

/**
 * "Only between these dates" — the date window row the prototype puts after the keywords:
 * a clock tile, the switch, then the two dates and the four window rules inline
 * (C-product §2.3 #6–7).
 */
export function WindowSection({ now, inline = false }: WindowSectionProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { register } = useFormContext<BuilderValues>();
  const [windowOn, setWindowOn] = useBuilderField('windowOn');
  const [windowStart] = useBuilderField('windowStart');
  const [windowEnd] = useBuilderField('windowEnd');
  const issue = windowIssue({ windowOn, windowStart, windowEnd }, now);

  return (
    <section
      data-testid={IDS.window}
      data-slot={inline ? undefined : 'card'}
      className={cn(
        'flex flex-col gap-3',
        inline
          ? 'border-border mt-1 border-t border-dashed pt-2'
          : 'bg-card mt-4 rounded-2xl border p-3',
      )}
    >
      <div className={cn('flex gap-3', inline ? 'items-center' : 'items-start')}>
        <span
          aria-hidden
          className={cn(
            'flex flex-none items-center justify-center',
            inline
              ? 'bg-muted text-muted-foreground size-7.5 rounded-sm'
              : 'bg-tone-butter text-tone-butter-foreground size-9 rounded-xl',
          )}
        >
          <Clock className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <SwitchRow
            label={t(KEYS.window.label)}
            help={inline ? undefined : t(KEYS.window.tip)}
            badge={inline ? <SectionHint text={t(KEYS.window.switchAria)} /> : undefined}
            checked={windowOn}
            onCheckedChange={setWindowOn}
            testId="builder-window-switch"
          />
        </div>
      </div>
      {windowOn ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t(KEYS.window.starts)}>
            {(id) => (
              <Input
                id={id}
                type="datetime-local"
                {...register('windowStart')}
                data-testid="builder-window-start"
              />
            )}
          </Field>
          <Field label={t(KEYS.window.ends)}>
            {(id) => (
              <Input
                id={id}
                type="datetime-local"
                {...register('windowEnd')}
                data-testid="builder-window-end"
              />
            )}
          </Field>
          {issue ? (
            <output className="text-destructive block text-[0.8125rem] sm:col-span-2">
              {t(KEYS.issue(issue))}
            </output>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
