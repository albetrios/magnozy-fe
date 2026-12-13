import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Input } from '@/shared/components/ui/input.tsx';
import { Switch } from '@/shared/components/ui/switch.tsx';
import { Textarea } from '@/shared/components/ui/textarea.tsx';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { BUILDER_LIMITS, type BuilderValues } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { AiButton } from '../AiButton/index.ts';
import { Field } from '../Field/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';

/**
 * "Ask them to follow" (the follow gate): the request, the Visit and Confirm button labels
 * (≤ 20). The next message only goes out once they follow.
 */
export function FollowSection({ onHover }: { onHover?: SectionHover }) {
  const { t } = useTranslation(BUILDER_NS);
  const { register, setValue } = useFormContext<BuilderValues>();
  const [on, setOn] = useBuilderField('followOn');
  const toggle = (
    <Switch
      checked={on}
      onCheckedChange={setOn}
      aria-label={t(KEYS.follow.switchAria)}
      data-testid="builder-follow-switch"
      className="data-[state=checked]:bg-success"
    />
  );
  return (
    <SectionShell
      step="follow"
      title={t(KEYS.follow.title)}
      help={on ? t(KEYS.follow.note) : undefined}
      action={toggle}
      onHover={onHover}
    >
      {on ? (
        <>
          <div className="flex items-start gap-2">
            <Textarea
              {...register('followText')}
              aria-label={t(KEYS.follow.title)}
              maxLength={BUILDER_LIMITS.buttonText}
              placeholder={t(KEYS.follow.placeholder)}
              data-testid="builder-follow-text"
            />
            <AiButton
              target="follow"
              onSuggest={(lines) => {
                if (lines[0]) setValue('followText', lines[0], { shouldDirty: true });
              }}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t(KEYS.follow.visit)}>
              {(id) => (
                <Input
                  id={id}
                  {...register('followVisit')}
                  maxLength={BUILDER_LIMITS.buttonTitle}
                  data-testid="builder-follow-visit"
                />
              )}
            </Field>
            <Field label={t(KEYS.follow.confirm)}>
              {(id) => (
                <Input
                  id={id}
                  {...register('followConfirm')}
                  maxLength={BUILDER_LIMITS.buttonTitle}
                  data-testid="builder-follow-confirm"
                />
              )}
            </Field>
          </div>
        </>
      ) : null}
    </SectionShell>
  );
}
