import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Input } from '@/shared/components/ui/input.tsx';
import { Switch } from '@/shared/components/ui/switch.tsx';
import { Textarea } from '@/shared/components/ui/textarea.tsx';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { BUILDER_LIMITS, type BuilderValues } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { AiButton } from '../AiButton/index.ts';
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
    />
  );
  return (
    <SectionShell
      step="follow"
      title={t(KEYS.follow.title)}
      hint={t(KEYS.follow.note)}
      action={toggle}
      on={on}
      onHover={onHover}
    >
      {on ? (
        <>
          {/* The AI button sits above the request, at the row's end, as in the prototype. */}
          <div className="flex justify-end">
            <AiButton
              target="follow"
              onSuggest={(lines) => {
                if (lines[0]) setValue('followText', lines[0], { shouldDirty: true });
              }}
            />
          </div>
          <Textarea
            {...register('followText')}
            aria-label={t(KEYS.follow.title)}
            maxLength={BUILDER_LIMITS.buttonText}
            placeholder={t(KEYS.follow.placeholder)}
            data-testid="builder-follow-text"
          />
          <div className="flex flex-wrap gap-2">
            <Input
              {...register('followVisit')}
              aria-label={t(KEYS.follow.visit)}
              placeholder={t(KEYS.follow.visit)}
              maxLength={BUILDER_LIMITS.buttonTitle}
              className="min-w-0 flex-[1_1_8rem] font-semibold"
              data-testid="builder-follow-visit"
            />
            <Input
              {...register('followConfirm')}
              aria-label={t(KEYS.follow.confirm)}
              placeholder={t(KEYS.follow.confirm)}
              maxLength={BUILDER_LIMITS.buttonTitle}
              className="min-w-0 flex-[1_1_8rem] font-semibold"
              data-testid="builder-follow-confirm"
            />
          </div>
        </>
      ) : null}
    </SectionShell>
  );
}
