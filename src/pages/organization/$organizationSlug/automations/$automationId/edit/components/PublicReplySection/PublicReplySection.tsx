import { useTranslation } from 'react-i18next';

import { Switch } from '@/shared/components/ui/switch.tsx';
import { notify } from '@/shared/notify/index.ts';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { BUILDER_LIMITS } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { AiButton } from '../AiButton/index.ts';
import { ChipInput, mergeChips } from '../ChipInput/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';
import { SwitchRow } from '../SwitchRow/index.ts';

/**
 * "Reply under their comment": the on switch in the title row, the reply lines (one picked at
 * random, ≤ 20 × 300), "@mention the commenter" and "Reply like a person" (needs ≥ 3 lines).
 */
export function PublicReplySection({ onHover }: { onHover?: SectionHover }) {
  const { t } = useTranslation(BUILDER_NS);
  const [on, setOn] = useBuilderField('publicReplyOn');
  const [replies, setReplies] = useBuilderField('publicReplies');
  const [mention, setMention] = useBuilderField('mentionOn');
  const [human, setHuman] = useBuilderField('humanOn');
  const toggle = (
    <Switch
      checked={on}
      onCheckedChange={setOn}
      aria-label={t(KEYS.publicReply.switchAria)}
      data-testid="builder-public-reply-switch"
      className="data-[state=checked]:bg-success"
    />
  );
  return (
    <SectionShell
      step="publicReply"

      title={t(KEYS.publicReply.title)}
      help={on ? t(KEYS.publicReply.random) : undefined}
      action={toggle}
      onHover={onHover}
    >
      {on ? (
        <>
          <ChipInput
            value={replies}
            onChange={setReplies}
            label={t(KEYS.publicReply.title)}
            placeholder={t(KEYS.publicReply.placeholder)}
            removeLabel={() => t(KEYS.publicReply.remove)}
            max={BUILDER_LIMITS.publicReplies}
            maxLength={BUILDER_LIMITS.publicReply}
            onDuplicate={() => notify.info(t(KEYS.toast.duplicateWord))}
            testId="builder-public-replies"
            enterHint={t(KEYS.keywords.enter)}
            trailing={
              <AiButton
                target="replies"
                onSuggest={(lines) =>
                  setReplies(mergeChips(replies, lines, BUILDER_LIMITS.publicReplies))
                }
              />
            }
          />
          <SwitchRow
            label={t(KEYS.publicReply.mention)}
            checked={mention}
            onCheckedChange={setMention}
            testId="builder-mention"
          />
          <SwitchRow
            label={t(KEYS.publicReply.human)}
            checked={human}
            onCheckedChange={setHuman}
            testId="builder-human"
          />
        </>
      ) : null}
    </SectionShell>
  );
}
