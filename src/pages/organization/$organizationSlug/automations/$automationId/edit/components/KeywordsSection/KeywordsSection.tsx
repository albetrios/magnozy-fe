import { type ReactNode, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { Check, Plus } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  hasHideCommentSwitch,
  TRIGGER_META,
  triggerLook,
} from '../../../../shared/trigger-catalog.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import { BUILDER_LIMITS } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { AiButton } from '../AiButton/index.ts';
import { addWords, ChipInput } from '../ChipInput/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';
import { SwitchRow } from '../SwitchRow/index.ts';
import { suggestionsFor } from './keyword-suggestions.ts';
import { tryMatch } from './try-it.model.ts';

/** "Often used": a used word shows ✓ and stays in place. */
function OftenUsed({
  suggestions,
  keywords,
  onAdd,
}: {
  suggestions: readonly string[];
  keywords: readonly string[];
  onAdd: (word: string) => void;
}) {
  const { t } = useTranslation(BUILDER_NS);
  const used = new Set(keywords.map((word) => word.toLowerCase()));
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-muted-foreground me-1 font-mono text-[0.6875rem] tracking-[.08em] uppercase">
        {t(KEYS.keywords.oftenUsed)}
      </span>
      {suggestions.map((word) => {
        const isUsed = used.has(word);
        return (
          <button
            key={word}
            type="button"
            disabled={isUsed}
            aria-label={
              isUsed ? t(KEYS.keywords.used, { word }) : t(KEYS.keywords.add, { word })
            }
            onClick={() => onAdd(word)}
            data-slot="pill"
            className={cn(
              'inline-flex h-8 items-center gap-1 rounded-full border border-dashed px-3 text-[0.8125rem] font-semibold',
              isUsed ? 'text-muted-foreground' : 'hover:bg-muted',
            )}
          >
            {isUsed ? (
              <Check aria-hidden className="size-3" />
            ) : (
              <Plus aria-hidden className="size-3" />
            )}
            {word}
          </button>
        );
      })}
    </div>
  );
}

/** "Try it": type what someone might send; the match (or none) shows inline. */
function TryIt({ keywords }: { keywords: readonly string[] }) {
  const { t } = useTranslation(BUILDER_NS);
  const [mode] = useBuilderField('keywordMode');
  const [said, setSaid] = useState('');
  const resultId = useId();
  const match = tryMatch(said, keywords, mode);
  return (
    <div className="border-border -mx-3 -mb-3 flex flex-col gap-1.5 border-t px-3 py-2.5">
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          data-slot="pill"
          className="bg-tone-peach size-6 flex-none rounded-full"
        />
        <input
          value={said}
          onChange={(event) => setSaid(event.target.value)}
          placeholder={t(KEYS.keywords.tryIt)}
          aria-label={t(KEYS.keywords.tryAria)}
          aria-describedby={said ? resultId : undefined}
          data-testid={IDS.tryIt}
          className="border-input bg-background min-w-0 flex-1 rounded-sm rounded-es-xs border px-2.5 py-1.5 text-sm outline-none"
        />
      </div>
      {said.trim() ? (
        <output
          id={resultId}
          data-testid={IDS.tryResult}
          className={cn(
            'block ps-8 text-[0.78125rem] font-semibold',
            match ? 'text-success' : 'text-muted-foreground',
          )}
        >
          {match
            ? t(KEYS.keywords.tryMatch, { word: match })
            : t(KEYS.keywords.tryNoMatch)}
        </output>
      ) : null}
    </div>
  );
}

/** What the help line promises in each match mode: only `similar` forgives a spelling (#19). */
const HELP_KEY = {
  similar: KEYS.keywords.help,
  contains: KEYS.keywords.helpContains,
  exact: KEYS.keywords.helpExact,
} as const;

/**
 * The trigger words (automation-builder.md row 3): one card with the keyword chips in the
 * trigger's colour (≤ 50, commas part them, duplicates refused with a toast), the "Enter" cap and the AI button,
 * "Often used", and the "Try it" row; "Answer any message" above it.
 */
export function KeywordsSection({
  onHover,
  extra,
}: {
  onHover?: SectionHover;
  /** A row at the end of the step (the date window, when it follows the keywords). */
  extra?: ReactNode;
}) {
  const { t } = useTranslation(BUILDER_NS);
  const [trigger] = useBuilderField('triggerType');
  const [keywords, setKeywords] = useBuilderField('keywords');
  const [mode] = useBuilderField('keywordMode');
  const [anything, setAnything] = useBuilderField('answersAnything');
  const [hide, setHide] = useBuilderField('hideComment');
  const tint = TONE_CLASSES[triggerLook(trigger).tone].surface;
  const suggestions = suggestionsFor(TRIGGER_META[trigger].family);

  return (
    <SectionShell
      step="keywords"
      title={t(KEYS.keywordTitle(trigger), { defaultValue: t(KEYS.step('keywords')) })}
      help={anything ? undefined : t(HELP_KEY[mode])}
      onHover={onHover}
    >
      {/* The prototype's step is the keyword card alone: no words already answers any message
          (magnozy-be, D176). The switch shows only for an automation saved as "answer any
          message", so it can be turned back to words. */}
      {anything ? (
        <SwitchRow
          label={t(KEYS.keywords.anything)}
          checked={anything}
          onCheckedChange={setAnything}
          testId="builder-anything"
        />
      ) : null}
      {anything ? null : (
        <div
          data-slot="card"
          className="bg-card flex flex-col gap-3 overflow-hidden rounded-lg border p-3"
        >
          <ChipInput
            bare
            splitWords
            value={keywords}
            onChange={setKeywords}
            label={t(KEYS.keywords.title)}
            placeholder={t(KEYS.keywords.placeholder)}
            removeLabel={(word) => t(KEYS.keywords.remove, { word })}
            max={BUILDER_LIMITS.keywords}
            maxLength={BUILDER_LIMITS.keyword}
            onDuplicate={() => notify.info(t(KEYS.toast.duplicateWord))}
            onTooLong={() =>
              notify.info(t(KEYS.toast.keywordLong, { max: BUILDER_LIMITS.keyword }))
            }
            onLimit={() => notify.info(t(KEYS.toast.keywordLimit))}
            chipClassName={tint}
            testId="builder-keywords"
            enterHint={t(KEYS.keywords.enter)}
            trailing={
              <AiButton
                target="keywords"
                onSuggest={(words) =>
                  setKeywords(
                    addWords(keywords, words.join(','), {
                      max: BUILDER_LIMITS.keywords,
                      maxLength: BUILDER_LIMITS.keyword,
                    }).next,
                  )
                }
              />
            }
          />
          <OftenUsed
            suggestions={suggestions}
            keywords={keywords}
            onAdd={(word) => setKeywords([...keywords, word])}
          />
          <TryIt keywords={keywords} />
        </div>
      )}
      {hasHideCommentSwitch(trigger) ? (
        <SwitchRow
          boxed
          label={t(KEYS.where.hide)}
          help={t(KEYS.where.firstOnly)}
          checked={hide}
          onCheckedChange={setHide}
          testId="builder-hide-comment"
        />
      ) : null}
      {extra}
    </SectionShell>
  );
}
