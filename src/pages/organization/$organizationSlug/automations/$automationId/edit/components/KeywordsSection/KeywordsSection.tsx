import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { Check, Plus } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import { TRIGGER_META, triggerLook } from '../../../../shared/trigger-catalog.ts';
import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { BUILDER_LIMITS } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { ChipInput } from '../ChipInput/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';
import { SwitchRow } from '../SwitchRow/index.ts';
import { suggestionsFor } from './keyword-suggestions.ts';

/**
 * The trigger words: keyword chips in the trigger's colour (≤ 50, duplicates refused with a
 * toast), "Answer any message", and the "Often used" suggestions — a used one shows ✓ and
 * stays in place.
 */
export function KeywordsSection({ onHover }: { onHover?: SectionHover }) {
  const { t } = useTranslation(BUILDER_NS);
  const [trigger] = useBuilderField('triggerType');
  const [keywords, setKeywords] = useBuilderField('keywords');
  const [anything, setAnything] = useBuilderField('answersAnything');
  const tint = TONE_CLASSES[triggerLook(trigger).tone].surface;
  const suggestions = suggestionsFor(TRIGGER_META[trigger].family);
  const used = new Set(keywords.map((word) => word.toLowerCase()));

  return (
    <SectionShell
      step="keywords"
      title={t(KEYS.step('keywords'))}
      help={t(KEYS.keywords.help)}
      onHover={onHover}
    >
      <SwitchRow
        label={t(KEYS.keywords.anything)}
        checked={anything}
        onCheckedChange={setAnything}
        testId="builder-anything"
      />
      {anything ? null : (
        <>
          <ChipInput
            value={keywords}
            onChange={setKeywords}
            label={t(KEYS.keywords.title)}
            placeholder={t(KEYS.keywords.placeholder)}
            removeLabel={(word) => t(KEYS.keywords.remove, { word })}
            max={BUILDER_LIMITS.keywords}
            maxLength={BUILDER_LIMITS.keyword}
            onDuplicate={() => notify.info(t(KEYS.toast.duplicateWord))}
            onLimit={() => notify.info(t(KEYS.toast.keywordLimit))}
            chipClassName={tint}
            testId="builder-keywords"
          />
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
                    isUsed
                      ? t(KEYS.keywords.used, { word })
                      : t(KEYS.keywords.add, { word })
                  }
                  onClick={() => setKeywords([...keywords, word])}
                  data-slot="pill"
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.78125rem] font-semibold',
                    isUsed ? 'text-muted-foreground border-dashed' : 'hover:bg-muted',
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
        </>
      )}
    </SectionShell>
  );
}
