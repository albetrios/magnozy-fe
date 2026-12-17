import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { DateTimePicker } from '@/shared/components/Picker/index.ts';
import { Input } from '@/shared/components/ui/input.tsx';
import { ArrowRight, Clock, Menu, Target } from '@/shared/icons/index.ts';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import type { BuilderValues, TargetScope } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { Field } from '../Field/index.ts';
import { PostPicker } from '../PostPicker/index.ts';
import { type ScopeTile, ScopeTiles } from '../ScopeTiles/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';

/** Which hint the (i) shows: the scope, or for one post whether it is picked yet. */
function whereHintKind(scope: TargetScope, mediaId: string | null | undefined) {
  if (scope !== 'specific') return scope;
  return mediaId ? 'picked' : 'pick';
}

/** Props for the builder's "Someone comments on" section: the preview hover hand-off. */
export interface WhereSectionProps {
  onHover?: SectionHover;
}

/**
 * "Someone comments on" (post comments): Any post / Next post / Date range / One post tiles,
 * the post range or the post picker (a frontend fixture until magnozy-be serves the media
 * library — its ID can still be pasted). "Hide their comment once the DM is sent" sits after the
 * keywords, in its own card (KeywordsSection).
 */
export function WhereSection({ onHover }: WhereSectionProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { register } = useFormContext<BuilderValues>();
  const [scope, setScope] = useBuilderField('targetScope');
  const [mediaId, setMediaId] = useBuilderField('targetMediaId');
  const [startsAt, setStartsAt] = useBuilderField('targetStartsAt');
  const [endsAt, setEndsAt] = useBuilderField('targetEndsAt');
  const tiles: ScopeTile<TargetScope>[] = [
    {
      value: 'any',
      label: t(KEYS.where.any),
      icon: Menu,
    },
    {
      value: 'next',
      label: t(KEYS.where.next),
      icon: ArrowRight,
    },
    {
      value: 'between',
      label: t(KEYS.where.between),
      icon: Clock,
    },
    {
      value: 'specific',
      label: t(KEYS.where.specific),
      icon: Target,
    },
  ];
  return (
    <SectionShell
      step="where"
      title={t(KEYS.where.title)}
      hint={t(KEYS.whereHint(whereHintKind(scope, mediaId)))}
      onHover={onHover}
    >
      <ScopeTiles
        label={t(KEYS.where.title)}
        value={scope}
        tiles={tiles}
        onChange={setScope}
        testId={(value) => `builder-scope-${value}`}
      />
      {scope === 'specific' ? <PostPicker value={mediaId} onChange={setMediaId} /> : null}
      {scope === 'specific' ? (
        <Field label={t(KEYS.where.postId)} help={t(KEYS.where.postIdHelp)}>
          {(id) => (
            <Input
              id={id}
              {...register('targetMediaId')}
              inputMode="numeric"
              data-testid="builder-post-id"
            />
          )}
        </Field>
      ) : null}
      {scope === 'between' ? (
        <div className="grid gap-3">
          <Field label={t(KEYS.where.from)}>
            {(id) => (
              <DateTimePicker
                id={id}
                value={startsAt}
                onChange={setStartsAt}
                testId="builder-target-starts"
              />
            )}
          </Field>
          <Field label={t(KEYS.where.to)}>
            {(id) => (
              <DateTimePicker
                id={id}
                value={endsAt}
                onChange={setEndsAt}
                testId="builder-target-ends"
              />
            )}
          </Field>
        </div>
      ) : null}
    </SectionShell>
  );
}
