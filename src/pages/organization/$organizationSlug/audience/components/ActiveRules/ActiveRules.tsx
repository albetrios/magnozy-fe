import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/components/ui/button.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Plus, X } from '@/shared/icons/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
  audienceRuleTestId,
} from '../../audience.constants.ts';
import type { AudienceRule, RuleKind } from '../../shared/audience-filters.ts';
import { ruleLabel } from '../../shared/audience-rule-label.ts';

/**
 * The active filters row (audience.md › Active filters): one chip per rule —
 * click to edit it, × to remove it — and "Clear all". Hidden with no rules.
 */
export function ActiveRules({
  rules,
  onEdit,
  onRemove,
  onClear,
  onSaveSegment,
}: {
  rules: readonly AudienceRule[];
  onEdit: (kind: RuleKind) => void;
  onRemove: (kind: RuleKind) => void;
  onClear: () => void;
  /** "+ Save as segment" (a dashed chip) — given for a writer's unsaved filter. */
  onSaveSegment?: () => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const { formatNumber } = useLocaleFormat();
  if (rules.length === 0) return null;
  return (
    <fieldset
      aria-label={t(AUDIENCE_KEYS.rules.label)}
      data-testid={AUDIENCE_TEST_IDS.rules}
      className="m-0 flex min-w-0 flex-wrap items-center gap-1.5 border-0 px-0 pt-0 pb-3"
    >
      {rules.map((rule) => {
        const label = ruleLabel(rule, t, formatNumber);
        return (
          <span
            key={rule.kind}
            data-slot="pill"
            className="bg-tone-lavender text-tone-lavender-foreground text-body flex min-h-8 items-center rounded-full ps-3 pe-1 font-semibold"
          >
            <button
              type="button"
              aria-label={`${t(AUDIENCE_KEYS.rules.edit)}: ${label}`}
              data-testid={`${audienceRuleTestId(rule.kind)}-chip`}
              onClick={() => onEdit(rule.kind)}
              className="pe-1"
            >
              {label}
            </button>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`${t(AUDIENCE_KEYS.rules.remove)}: ${label}`}
              onClick={() => onRemove(rule.kind)}
              data-slot="pill"
              className="hover:bg-background/40 rounded-full"
            >
              <X aria-hidden />
            </Button>
          </span>
        );
      })}
      {onSaveSegment ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-slot="pill"
          data-testid={AUDIENCE_TEST_IDS.rulesSaveSegment}
          onClick={onSaveSegment}
          className="border-tone-lavender-foreground/60 text-tone-lavender-foreground hover:bg-tone-lavender/45 hover:text-tone-lavender-foreground min-h-8 rounded-full border-[1.5px] border-dashed"
        >
          <Plus aria-hidden className="size-3.5" />
          {t(AUDIENCE_KEYS.segments.save)}
        </Button>
      ) : null}
      <Button
        type="button"
        variant="link"
        size="sm"
        data-testid={AUDIENCE_TEST_IDS.clearRules}
        onClick={onClear}
      >
        {t(AUDIENCE_KEYS.rules.clearAll)}
      </Button>
    </fieldset>
  );
}
