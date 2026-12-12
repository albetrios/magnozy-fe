import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { Input } from '@/shared/components/ui/input.tsx';
import { Camera, ScrollText } from '@/shared/icons/index.ts';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import type { BuilderValues, TargetScope } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { Field } from '../Field/index.ts';
import { type ScopeTile, ScopeTiles } from '../ScopeTiles/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';

/** "Which story?" (story replies): Any story / A specific story, by the story's ID for now. */
export function StorySection({ onHover }: { onHover?: SectionHover }) {
  const { t } = useTranslation(BUILDER_NS);
  const { register } = useFormContext<BuilderValues>();
  const [scope, setScope] = useBuilderField('targetScope');
  const tiles: ScopeTile<TargetScope>[] = [
    {
      value: 'any',
      label: t(KEYS.story.any),
      icon: ScrollText,
      tint: TONE_CLASSES.mint.surface,
    },
    {
      value: 'specific',
      label: t(KEYS.story.specific),
      icon: Camera,
      tint: TONE_CLASSES.blush.surface,
    },
  ];
  return (
    <SectionShell step="story" title={t(KEYS.story.title)} onHover={onHover}>
      <ScopeTiles
        label={t(KEYS.story.title)}
        value={scope === 'specific' ? 'specific' : 'any'}
        tiles={tiles}
        onChange={setScope}
        testId={(value) => `builder-story-${value}`}
      />
      {scope === 'specific' ? (
        <Field label={t(KEYS.story.storyId)}>
          {(id) => (
            <Input
              id={id}
              {...register('targetStoryId')}
              inputMode="numeric"
              data-testid="builder-story-id"
            />
          )}
        </Field>
      ) : null}
    </SectionShell>
  );
}
