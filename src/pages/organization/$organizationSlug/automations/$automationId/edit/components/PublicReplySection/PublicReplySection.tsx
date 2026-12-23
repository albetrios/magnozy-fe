import { useTranslation } from 'react-i18next';

import { Switch } from '@/shared/components/ui/switch.tsx';
import { notify } from '@/shared/notify/index.ts';

import { usePlanLocks } from '../../../../shared/hooks/usePlanLocks/index.ts';
import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { BUILDER_LIMITS } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { AiButton } from '../AiButton/index.ts';
import { ChipInput, mergeChips } from '../ChipInput/index.ts';
import { CreatorPill } from '../CreatorPill/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';
import { SwitchRow } from '../SwitchRow/index.ts';

/**
 * "Reply under their comment": the on switch in the title row, the reply lines (one picked at
 * random, ≤ 20 × 300), "@mention the commenter" and "Reply like a person" (needs ≥ 3 lines) —
 * locked on a plan without it (`reply_like_person`, #39): the "Creator" pill and the upgrade
 * note, and its switch can be turned off but not on.
 */
export function PublicReplySection({ onHover }: { onHover?: SectionHover }) {
  const { t } = useTranslation(BUILDER_NS);
  const [on, setOn] = useBuilderField('publicReplyOn');
  const [replies, setReplies] = useBuilderField('publicReplies');
  const [mention, setMention] = useBuilderField('mentionOn');
  const [human, setHuman] = useBuilderField('humanOn');
  const humanLocked = usePlanLocks().has('reply_like_person');
  const toggle = (
    <Switch
      checked={on}
      onCheckedChange={setOn}
      aria-label={t(KEYS.publicReply.switchAria)}
      data-testid="builder-public-reply-switch"
    />
  );
  return (
    <SectionShell
      step="publicReply"
      title={t(KEYS.publicReply.title)}
      action={toggle}
      on={on}
      onHover={onHover}
    >
      {on ? (
        <>
          <div
            data-slot="card"
            className="bg-card focus-within:border-primary rounded-lg border-[1.5px] p-2"
          >
            <ChipInput
              bare
              chipClassName="bg-background min-h-8 rounded-sm border ps-3 pe-1"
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
          </div>
          <p className="text-muted-foreground text-[0.78125rem] leading-[1.4]">
            {t(KEYS.publicReply.random)}
          </p>
          <SwitchRow
            boxed
            label={t(KEYS.publicReply.mention)}
            checked={mention}
            onCheckedChange={setMention}
            testId="builder-mention"
          />
          <SwitchRow
            boxed
            label={t(KEYS.publicReply.human)}
            checked={human}
            onCheckedChange={setHuman}
            badge={
              humanLocked ? <CreatorPill testId="builder-human-creator" /> : undefined
            }
            help={
              humanLocked ? (
                <span data-testid="builder-human-creator-note">
                  {t(KEYS.collect.creatorNote)}
                </span>
              ) : undefined
            }
            disabled={humanLocked && !human}
            testId="builder-human"
          />
        </>
      ) : null}
    </SectionShell>
  );
}
