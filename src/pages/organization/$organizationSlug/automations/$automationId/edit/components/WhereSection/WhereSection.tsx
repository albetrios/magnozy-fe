import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { Input } from '@/shared/components/ui/input.tsx';
import { ArrowRight, Clock, ImageIcon, Menu } from '@/shared/icons/index.ts';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import type { BuilderValues, TargetScope } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { Field } from '../Field/index.ts';
import { type ScopeTile, ScopeTiles } from '../ScopeTiles/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';
import { SwitchRow } from '../SwitchRow/index.ts';

/** Props for the builder's "Someone comments on" section: the preview hover hand-off. */
export interface WhereSectionProps {
  onHover?: SectionHover;
}

/**
 * "Someone comments on" (post comments): Any post / Next post / Date range / One post tiles,
 * the post range or the post's ID, and "Hide their comment once the DM is sent". The post
 * picker needs the media library — until then One post takes the post's ID (deviation).
 */
export function WhereSection({ onHover }: WhereSectionProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { register } = useFormContext<BuilderValues>();
  const [scope, setScope] = useBuilderField('targetScope');
  const [hide, setHide] = useBuilderField('hideComment');
  const tiles: ScopeTile<TargetScope>[] = [
    {
      value: 'any',
      label: t(KEYS.where.any),
      icon: Menu,
      tint: TONE_CLASSES.mint.surface,
    },
    {
      value: 'next',
      label: t(KEYS.where.next),
      icon: ArrowRight,
      tint: TONE_CLASSES.sky.surface,
    },
    {
      value: 'between',
      label: t(KEYS.where.between),
      icon: Clock,
      tint: TONE_CLASSES.butter.surface,
    },
    {
      value: 'specific',
      label: t(KEYS.where.specific),
      icon: ImageIcon,
      tint: TONE_CLASSES.lavender.surface,
    },
  ];
  return (
    <SectionShell step="where" title={t(KEYS.where.title)} onHover={onHover}>
      <ScopeTiles
        label={t(KEYS.where.title)}
        value={scope}
        tiles={tiles}
        onChange={setScope}
        testId={(value) => `builder-scope-${value}`}
      />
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
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t(KEYS.where.from)}>
            {(id) => (
              <Input id={id} type="datetime-local" {...register('targetStartsAt')} />
            )}
          </Field>
          <Field label={t(KEYS.where.to)}>
            {(id) => (
              <Input id={id} type="datetime-local" {...register('targetEndsAt')} />
            )}
          </Field>
        </div>
      ) : null}
      <SwitchRow
        label={t(KEYS.where.hide)}
        help={t(KEYS.where.firstOnly)}
        checked={hide}
        onCheckedChange={setHide}
      />
    </SectionShell>
  );
}
