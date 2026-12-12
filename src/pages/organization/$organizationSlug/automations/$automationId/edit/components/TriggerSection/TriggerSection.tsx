import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { Input } from '@/shared/components/ui/input.tsx';
import { Play } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  AUTOMATIONS_NS,
  TRIGGER_COPY_KEYS,
} from '../../../../shared/automations-i18n.ts';
import { StartPicker } from '../../../../shared/components/StartPicker/index.ts';
import { placeOfTrigger } from '../../../../shared/start-catalog.ts';
import { triggerLook } from '../../../../shared/trigger-catalog.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import type { BuilderValues } from '../../edit.contracts.ts';
import { windowIssue } from '../../edit.validation.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { Field } from '../Field/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';
import { SwitchRow } from '../SwitchRow/index.ts';

/**
 * Props for the builder's trigger section: the account handle, the sheet's open time and
 * the preview hover hand-off.
 */
export interface TriggerSectionProps {
  handle: string | null;
  /** When the sheet opened — "the window has already ended" is judged against it. */
  now: number;
  onHover?: SectionHover;
}

/**
 * "This automation starts when": the trigger card with "Change" (the start picker in switch
 * mode — the messages are kept), and the date window switch with its two dates and the four
 * window rules shown inline (C-product §2.3 #6–7).
 */
export function TriggerSection({ handle, now, onHover }: TriggerSectionProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { t: tList } = useTranslation(AUTOMATIONS_NS);
  const { register } = useFormContext<BuilderValues>();
  const [trigger, setTrigger] = useBuilderField('triggerType');
  const [windowOn, setWindowOn] = useBuilderField('windowOn');
  const [windowStart] = useBuilderField('windowStart');
  const [windowEnd] = useBuilderField('windowEnd');
  const [picking, setPicking] = useState(false);
  const { tone, icon: Icon } = triggerLook(trigger);
  const issue = windowIssue({ windowOn, windowStart, windowEnd }, now);

  return (
    <SectionShell
      step="trigger"
      icon={<Play />}
      title={t(KEYS.trigger.title)}
      onHover={onHover}
    >
      <div
        data-slot="card"
        className="bg-card flex items-center gap-3 rounded-2xl border p-3"
      >
        <span
          aria-hidden
          className={cn(
            'flex size-10 flex-none items-center justify-center rounded-xl',
            TONE_CLASSES[tone].surface,
          )}
        >
          <Icon className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">{tList(TRIGGER_COPY_KEYS.where(trigger))}</p>
          <p className="text-muted-foreground text-[0.78125rem]">
            {tList(TRIGGER_COPY_KEYS.caption(trigger))}
          </p>
        </div>
        <button
          type="button"
          data-testid={IDS.change}
          data-slot="pill"
          aria-label={t(KEYS.trigger.changeAria)}
          onClick={() => setPicking(true)}
          className="hover:bg-muted rounded-full border px-3 py-1.5 text-[0.8125rem] font-semibold"
        >
          {t(KEYS.trigger.change)}
        </button>
      </div>
      <SwitchRow
        label={t(KEYS.window.label)}
        help={t(KEYS.window.switchAria)}
        checked={windowOn}
        onCheckedChange={setWindowOn}
        testId="builder-window-switch"
      />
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
            <p role="status" className="text-destructive text-[0.8125rem] sm:col-span-2">
              {t(KEYS.issue(issue))}
            </p>
          ) : null}
        </div>
      ) : null}
      {picking ? (
        <StartPicker
          open
          mode="switch"
          handle={handle}
          initialPlace={placeOfTrigger(trigger)}
          onOpenChange={setPicking}
          onPick={(option) => {
            setTrigger(option.seed.trigger);
            setPicking(false);
            notify.success(t(KEYS.toast.startChanged));
          }}
        />
      ) : null}
    </SectionShell>
  );
}
