import { useTranslation } from 'react-i18next';

import { Camera, ScrollText } from '@/shared/icons/index.ts';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import type { TargetScope } from '../../edit.contracts.ts';
import { mediaIdOf } from '../../edit.validation.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { MediaIdField } from '../MediaIdField/index.ts';
import { PostPicker } from '../PostPicker/index.ts';
import { type ScopeTile, ScopeTiles } from '../ScopeTiles/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';

/** "Which story?" (story replies): Any story / A specific story, by the story's ID for now. */
export function StorySection({ onHover }: { onHover?: SectionHover }) {
  const { t } = useTranslation(BUILDER_NS);
  const [scope, setScope] = useBuilderField('targetScope');
  const [storyId, setStoryId] = useBuilderField('targetStoryId');
  const tiles: ScopeTile<TargetScope>[] = [
    {
      value: 'any',
      label: t(KEYS.story.any),
      icon: ScrollText,
    },
    {
      value: 'specific',
      label: t(KEYS.story.specific),
      icon: Camera,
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
        <PostPicker value={mediaIdOf(storyId)} onChange={setStoryId} source="stories" />
      ) : null}
      {scope === 'specific' ? (
        <MediaIdField
          name="targetStoryId"
          label={t(KEYS.story.storyId)}
          testId="builder-story-id"
        />
      ) : null}
    </SectionShell>
  );
}
