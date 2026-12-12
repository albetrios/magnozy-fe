import { useTranslation } from 'react-i18next';

import { notify } from '@/shared/notify/index.ts';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { BUILDER_LIMITS } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { ChipInput } from '../ChipInput/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';

/** Starter questions (Conversation starter): up to 4 questions of up to 80 characters. */
export function QuestionsSection({ onHover }: { onHover?: SectionHover }) {
  const { t } = useTranslation(BUILDER_NS);
  const [questions, setQuestions] = useBuilderField('starterQuestions');
  return (
    <SectionShell
      step="questions"
      title={t(KEYS.questions.title)}
      help={t(KEYS.questions.help)}
      onHover={onHover}
    >
      <ChipInput
        value={questions}
        onChange={setQuestions}
        label={t(KEYS.questions.title)}
        placeholder={t(KEYS.questions.placeholder)}
        removeLabel={(word) => t(KEYS.keywords.remove, { word })}
        max={BUILDER_LIMITS.starterQuestions}
        maxLength={BUILDER_LIMITS.starterQuestion}
        onDuplicate={() => notify.info(t(KEYS.toast.duplicateWord))}
        onLimit={() => notify.info(t(KEYS.toast.questionLimit))}
        testId="builder-questions"
      />
    </SectionShell>
  );
}
