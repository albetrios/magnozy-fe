import { useTranslation } from 'react-i18next';

import { notify } from '@/shared/notify/index.ts';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { BUILDER_LIMITS } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { ChipInput } from '../ChipInput/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';

/** "Tag them": lower-case tags (≤ 20 × 50) added when the person gets the messages. */
export function TagsSection({ onHover }: { onHover?: SectionHover }) {
  const { t } = useTranslation(BUILDER_NS);
  const [tags, setTags] = useBuilderField('tags');
  return (
    <SectionShell
      step="tags"
      title={t(KEYS.tags.title)}
      help={t(KEYS.tags.help)}
      onHover={onHover}
    >
      <ChipInput
        value={tags}
        onChange={setTags}
        lowercase
        label={t(KEYS.tags.title)}
        placeholder={t(KEYS.tags.placeholder)}
        removeLabel={(tag) => t(KEYS.tags.remove, { tag })}
        max={BUILDER_LIMITS.tags}
        maxLength={BUILDER_LIMITS.tag}
        onDuplicate={() => notify.info(t(KEYS.toast.duplicateWord))}
        testId="builder-tags"
      />
    </SectionShell>
  );
}
