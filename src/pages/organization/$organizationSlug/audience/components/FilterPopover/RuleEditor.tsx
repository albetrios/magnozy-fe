import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Input } from '@/shared/components/ui/input.tsx';
import { Label } from '@/shared/components/ui/label.tsx';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  audienceRuleTestId,
} from '../../audience.constants.ts';
import type { ContactTag } from '../../shared/audience-contracts.ts';
import { type AudienceRule, TAGS_FILTER_MAX } from '../../shared/audience-filters.ts';
import { ChoiceChips } from '../../shared/components/ChoiceChips/index.ts';

const FIELDS = AUDIENCE_KEYS.rules.fields;

/** A whole number at least `min`, or `fallback` for an empty or bad entry. */
function wholeNumber(raw: string, min: number, fallback: number): number {
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) && value >= min ? value : fallback;
}

/** The tag chips of a tags rule: every tag of the account, with its count. */
function TagPicker({
  rule,
  tags,
  onChange,
}: {
  rule: Extract<AudienceRule, { kind: 'tags' }>;
  tags: readonly ContactTag[];
  onChange: (rule: AudienceRule) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  if (tags.length === 0) {
    return <p className="text-muted-foreground text-body">{t(FIELDS.noTags)}</p>;
  }
  const toggle = (tag: string) => {
    const on = rule.values.includes(tag);
    const values = on
      ? rule.values.filter((value) => value !== tag)
      : [...rule.values, tag];
    onChange({ ...rule, values: values.slice(0, TAGS_FILTER_MAX) });
  };
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => {
        const on = rule.values.includes(tag.tag);
        return (
          <button
            key={tag.tag}
            type="button"
            aria-pressed={on}
            data-slot="pill"
            onClick={() => toggle(tag.tag)}
            className={cn(
              'text-body flex min-h-8 items-center gap-1.5 rounded-full border px-3 font-semibold',
              on
                ? 'bg-foreground text-background border-foreground'
                : 'border-border hover:bg-accent',
            )}
          >
            {tag.tag}
            <span className="font-mono text-xs opacity-70">{tag.contact_count}</span>
          </button>
        );
      })}
    </div>
  );
}

/** The fields of one rule (audience.md › Filter rule, level 2). Changes apply at once. */
export function RuleEditor({
  rule,
  tags,
  onChange,
}: {
  rule: AudienceRule;
  tags: readonly ContactTag[];
  onChange: (rule: AudienceRule) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const prefix = audienceRuleTestId(rule.kind);
  const yesNo = [
    { value: 'yes', label: t(FIELDS.yes) },
    { value: 'no', label: t(FIELDS.no) },
  ] as const;
  switch (rule.kind) {
    case 'email':
    case 'phone':
      return (
        <ChoiceChips
          label={t(AUDIENCE_KEYS.rules.kinds[rule.kind])}
          value={rule.value}
          choices={[
            { value: 'has', label: t(FIELDS.has) },
            { value: 'none', label: t(FIELDS.none) },
          ]}
          onChange={(value) => onChange({ ...rule, value })}
          testIdPrefix={prefix}
        />
      );
    case 'followsYou':
    case 'youFollow':
    case 'inFlow':
      return (
        <ChoiceChips
          label={t(AUDIENCE_KEYS.rules.kinds[rule.kind])}
          value={rule.value}
          choices={yesNo}
          onChange={(value) => onChange({ ...rule, value })}
          testIdPrefix={prefix}
        />
      );
    case 'followers':
      return (
        <div className="flex flex-col gap-3">
          <ChoiceChips
            label={t(FIELDS.compare)}
            value={rule.compare}
            choices={[
              { value: 'more', label: t(FIELDS.more) },
              { value: 'less', label: t(FIELDS.less) },
            ]}
            onChange={(compare) => onChange({ ...rule, compare })}
            testIdPrefix={prefix}
          />
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            aria-label={t(FIELDS.value)}
            data-testid={`${prefix}-value`}
            defaultValue={rule.value}
            onChange={(event) =>
              onChange({ ...rule, value: wholeNumber(event.target.value, 0, 0) })
            }
            className="max-w-40"
          />
        </div>
      );
    case 'tags':
      return (
        <div className="flex flex-col gap-3">
          <ChoiceChips
            label={t(FIELDS.match)}
            value={rule.match}
            choices={[
              { value: 'any', label: t(FIELDS.any) },
              { value: 'all', label: t(FIELDS.all) },
              { value: 'none', label: t(FIELDS.noneOf) },
            ]}
            onChange={(match) => onChange({ ...rule, match })}
            testIdPrefix={prefix}
          />
          <TagPicker rule={rule} tags={tags} onChange={onChange} />
        </div>
      );
    default:
      return (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="audience-rule-days">{t(FIELDS.days)}</Label>
          <Input
            id="audience-rule-days"
            type="number"
            inputMode="numeric"
            min={1}
            placeholder="14"
            data-testid={`${prefix}-value`}
            defaultValue={rule.days}
            onChange={(event) =>
              onChange({ kind: 'firstSeen', days: wholeNumber(event.target.value, 1, 1) })
            }
            className="max-w-40"
          />
        </div>
      );
  }
}
