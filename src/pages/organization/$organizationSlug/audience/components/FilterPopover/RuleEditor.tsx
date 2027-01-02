import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { OptionSelect } from '@/shared/components/OptionSelect/index.ts';
import { DatePicker } from '@/shared/components/Picker/index.ts';
import { Input } from '@/shared/components/ui/input.tsx';
import { Label } from '@/shared/components/ui/label.tsx';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

import { RefreshPostsButton } from '../../../shared/components/RefreshPostsButton/index.ts';
import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  audienceRuleTestId,
} from '../../audience.constants.ts';
import type { AutomationName } from '../../shared/audience-api.ts';
import type {
  ContactProperty,
  ContactTag,
  InstagramMedia,
} from '../../shared/audience-contracts.ts';
import {
  type AudienceRule,
  AUTOMATION_ENGAGEMENTS,
  type EngagementKind,
  isEngagementRule,
  isPropertyRule,
  lookbackMaxOf,
  type PropertyOperator,
  TAGS_FILTER_MAX,
  WHEN_PRESETS,
} from '../../shared/audience-filters.ts';
import { audienceQueryKeys } from '../../shared/audience-query-keys.ts';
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

/** The 44px dropdown the rule fields use. */
const SELECT_CLASS = 'h-11 max-w-80';

/** A labelled field of a rule (a select, a number, a text). */
function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-muted-foreground text-caption font-semibold">
        {label}
      </Label>
      {children}
    </div>
  );
}

/** The automations select: "Any automation", then the account's by name. */
function AutomationSelect({
  id,
  label,
  value,
  automations,
  onChange,
  testId,
}: {
  id: string;
  label: string;
  value: string;
  automations: readonly AutomationName[];
  onChange: (automation: AutomationName | null) => void;
  testId: string;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  return (
    <Field id={id} label={label}>
      <OptionSelect
        id={id}
        value={value}
        emptyLabel={t(FIELDS.anyAutomation)}
        options={automations.map((automation) => ({
          value: automation.id,
          label: automation.name,
        }))}
        onChange={(next) => onChange(automations.find((one) => one.id === next) ?? null)}
        testId={testId}
        className={SELECT_CLASS}
      />
    </Field>
  );
}

/** How much of a caption a post option shows. */
const CAPTION_CHARACTERS = 60;

/** A post's option label: its caption's start, else "Post · <date>". */
function mediaLabel(
  media: InstagramMedia,
  postLabel: string,
  formatDate: (iso: string) => string,
): string {
  const caption = media.caption?.trim().replace(/\s+/g, ' ') ?? '';
  if (caption) {
    return caption.length > CAPTION_CHARACTERS
      ? `${caption.slice(0, CAPTION_CHARACTERS - 1)}…`
      : caption;
  }
  return media.published_at
    ? `${postLabel} · ${formatDate(media.published_at)}`
    : postLabel;
}

/**
 * The post select: "Any post or reel", then the account's latest saved posts and reels, with the
 * Refresh that reads the newest ones from Instagram.
 */
function PostSelect({
  value,
  media,
  onChange,
  testId,
}: {
  value: string;
  media: readonly InstagramMedia[];
  onChange: (media: InstagramMedia | null) => void;
  testId: string;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const { formatDate } = useLocaleFormat();
  const organizationId = useOrganizationId();
  const accountId = useChannelAccounts().current?.id ?? null;
  return (
    <Field id="audience-rule-post" label={t(FIELDS.post)}>
      <OptionSelect
        id="audience-rule-post"
        value={value}
        emptyLabel={t(FIELDS.anyPost)}
        options={media.map((one) => ({
          value: one.instagram_media_id,
          label: mediaLabel(one, t(FIELDS.post), formatDate),
        }))}
        onChange={(next) =>
          onChange(media.find((one) => one.instagram_media_id === next) ?? null)
        }
        testId={testId}
        className={SELECT_CLASS}
      />
      <RefreshPostsButton
        accountId={accountId}
        queryKeys={[audienceQueryKeys.media(organizationId, accountId)]}
        className="max-w-80"
      />
    </Field>
  );
}

/** An engagement rule: the "When" chips, a days field for Custom, then its picker. */
function EngagementEditor({
  rule,
  automations,
  media,
  onChange,
  prefix,
}: {
  rule: Extract<AudienceRule, { kind: EngagementKind }>;
  automations: readonly AutomationName[];
  media: readonly InstagramMedia[];
  onChange: (rule: AudienceRule) => void;
  prefix: string;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const { formatDate } = useLocaleFormat();
  const preset =
    !rule.custom && (WHEN_PRESETS as readonly number[]).includes(rule.days)
      ? String(rule.days)
      : 'custom';
  const whenLabels: Record<string, string> = {
    '1': t(FIELDS.today),
    '7': t(FIELDS.sevenDays),
    '30': t(FIELDS.thirtyDays),
    '90': t(FIELDS.ninetyDays),
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <span className="text-muted-foreground text-caption font-semibold">
          {t(FIELDS.when)}
        </span>
        <ChoiceChips
          label={t(FIELDS.when)}
          value={preset}
          choices={[
            ...WHEN_PRESETS.map((days) => ({
              value: String(days),
              label: whenLabels[String(days)] ?? String(days),
            })),
            { value: 'custom', label: t(FIELDS.custom) },
          ]}
          onChange={(value) =>
            onChange(
              value === 'custom'
                ? { ...rule, custom: true }
                : { ...rule, custom: false, days: Number(value) },
            )
          }
          testIdPrefix={`${prefix}-when`}
        />
      </div>
      {preset === 'custom' ? (
        <Field id="audience-rule-days" label={t(FIELDS.days)}>
          <Input
            id="audience-rule-days"
            type="number"
            inputMode="numeric"
            min={1}
            max={lookbackMaxOf(rule.kind)}
            placeholder="14"
            data-testid={`${prefix}-value`}
            defaultValue={rule.days}
            onChange={(event) =>
              onChange({
                ...rule,
                custom: true,
                days: Math.min(
                  lookbackMaxOf(rule.kind),
                  wholeNumber(event.target.value, 1, 1),
                ),
              })
            }
            // The field shows the days that are asked: a longer window is cut to the longest.
            onBlur={(event) => {
              event.target.value = String(rule.days);
            }}
            className="max-w-40"
          />
        </Field>
      ) : null}
      {AUTOMATION_ENGAGEMENTS.includes(rule.kind) ? (
        <AutomationSelect
          id="audience-rule-automation"
          label={t(FIELDS.automation)}
          value={rule.automationId ?? ''}
          automations={automations}
          testId={`${prefix}-automation`}
          onChange={(automation) =>
            onChange({
              ...rule,
              automationId: automation?.id ?? '',
              automationName: automation?.name ?? '',
            })
          }
        />
      ) : null}
      {rule.kind === 'engComment' ? (
        <PostSelect
          value={rule.post ?? ''}
          media={media}
          testId={`${prefix}-post`}
          onChange={(picked) =>
            onChange({
              ...rule,
              post: picked?.instagram_media_id ?? '',
              postName: picked ? mediaLabel(picked, t(FIELDS.post), formatDate) : '',
            })
          }
        />
      ) : null}
    </div>
  );
}

/** The operators a custom property's type offers, in the design's order. */
const PROPERTY_OPERATORS: Record<ContactProperty['type'], PropertyOperator[]> = {
  text: ['contains', 'is', 'set', 'empty'],
  number: ['more', 'less', 'equals', 'set', 'empty'],
  date: ['after', 'before', 'set', 'empty'],
  yes_no: ['is'],
  one_of: ['is'],
};

/** A custom property rule's fields, by the property's type. */
function PropertyEditor({
  rule,
  properties,
  onChange,
  prefix,
}: {
  rule: Extract<AudienceRule, { kind: `prop-${string}` }>;
  properties: readonly ContactProperty[];
  onChange: (rule: AudienceRule) => void;
  prefix: string;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const operatorLabels: Record<PropertyOperator, string> = {
    contains: t(FIELDS.contains),
    is: t(FIELDS.exactly),
    more: t(FIELDS.more),
    less: t(FIELDS.less),
    equals: t(FIELDS.equals),
    after: t(FIELDS.after),
    before: t(FIELDS.before),
    set: t(FIELDS.isSet),
    empty: t(FIELDS.isEmpty),
  };
  if (rule.type === 'yes_no') {
    return (
      <ChoiceChips
        label={rule.label}
        value={rule.value === 'no' ? 'no' : 'yes'}
        choices={[
          { value: 'yes', label: t(FIELDS.yes) },
          { value: 'no', label: t(FIELDS.no) },
        ]}
        onChange={(value) => onChange({ ...rule, value })}
        testIdPrefix={prefix}
      />
    );
  }
  if (rule.type === 'one_of') {
    const options = properties.find((one) => one.id === rule.propertyId)?.options ?? [];
    return (
      <Field id="audience-rule-option" label={t(FIELDS.listIs, { name: rule.label })}>
        <OptionSelect
          id="audience-rule-option"
          value={rule.value}
          emptyLabel={t(FIELDS.pickOption)}
          options={options}
          onChange={(value) => onChange({ ...rule, value })}
          testId={`${prefix}-value`}
          className={SELECT_CLASS}
        />
      </Field>
    );
  }
  const needsValue = rule.operator !== 'set' && rule.operator !== 'empty';
  return (
    <div className="flex flex-col gap-3">
      <ChoiceChips
        label={t(FIELDS.match)}
        value={rule.operator}
        choices={PROPERTY_OPERATORS[rule.type].map((value) => ({
          value,
          label: operatorLabels[value],
        }))}
        onChange={(operator) => onChange({ ...rule, operator })}
        testIdPrefix={prefix}
      />
      {needsValue ? (
        <Field
          id="audience-rule-value"
          label={rule.type === 'date' ? t(FIELDS.date) : t(FIELDS.propValue)}
        >
          <RuleValueInput rule={rule} prefix={prefix} onChange={onChange} />
        </Field>
      ) : null}
    </div>
  );
}

/** The value field of a property rule: a date picker for dates, else a text or number field. */
function RuleValueInput({
  rule,
  prefix,
  onChange,
}: {
  rule: Extract<AudienceRule, { kind: `prop-${string}` }>;
  prefix: string;
  onChange: (rule: AudienceRule) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  if (rule.type === 'date') {
    return (
      <DatePicker
        id="audience-rule-value"
        value={rule.value || null}
        onChange={(date) => onChange({ ...rule, value: date ?? '' })}
        label={rule.label}
        past={3650}
        future={3650}
        testId={`${prefix}-value`}
        className="max-w-80"
      />
    );
  }
  return (
    <Input
      id="audience-rule-value"
      type={rule.type === 'number' ? 'number' : 'text'}
      placeholder={rule.type === 'number' ? '0' : t(FIELDS.propValuePlaceholder)}
      data-testid={`${prefix}-value`}
      defaultValue={rule.value}
      onChange={(event) => onChange({ ...rule, value: event.target.value })}
      className="max-w-80"
    />
  );
}

/** The fields of one rule (audience.md › Filter rule, level 2). Changes apply at once. */
export function RuleEditor({
  rule,
  tags,
  automations = [],
  media = [],
  properties = [],
  onChange,
}: {
  rule: AudienceRule;
  tags: readonly ContactTag[];
  automations?: readonly AutomationName[];
  /** The account's latest posts and reels (the "Commented" rule's post picker). */
  media?: readonly InstagramMedia[];
  properties?: readonly ContactProperty[];
  onChange: (rule: AudienceRule) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const prefix = audienceRuleTestId(rule.kind);
  const yesNo = [
    { value: 'yes', label: t(FIELDS.yes) },
    { value: 'no', label: t(FIELDS.no) },
  ] as const;
  if (isPropertyRule(rule)) {
    return (
      <PropertyEditor
        rule={rule}
        properties={properties}
        onChange={onChange}
        prefix={prefix}
      />
    );
  }
  if (isEngagementRule(rule)) {
    return (
      <EngagementEditor
        rule={rule}
        automations={automations}
        media={media}
        onChange={onChange}
        prefix={prefix}
      />
    );
  }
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
    case 'username':
      return (
        <div className="flex flex-col gap-3">
          <ChoiceChips
            label={t(FIELDS.match)}
            value={rule.match}
            choices={[
              { value: 'contains', label: t(FIELDS.contains) },
              { value: 'exact', label: t(FIELDS.exactly) },
            ]}
            onChange={(match) => onChange({ ...rule, match })}
            testIdPrefix={prefix}
          />
          <Field id="audience-rule-username" label={t(FIELDS.username)}>
            <Input
              id="audience-rule-username"
              placeholder={t(FIELDS.usernamePlaceholder)}
              data-testid={`${prefix}-value`}
              defaultValue={rule.value}
              onChange={(event) => onChange({ ...rule, value: event.target.value })}
              className="max-w-80"
            />
          </Field>
        </div>
      );
    case 'sourceAutomation':
      return (
        <AutomationSelect
          id="audience-rule-source"
          label={t(FIELDS.automation)}
          value={rule.automationId}
          automations={automations}
          testId={`${prefix}-value`}
          onChange={(automation) =>
            onChange({
              ...rule,
              automationId: automation?.id ?? '',
              automationName: automation?.name ?? '',
            })
          }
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
          <Field id="audience-rule-followers" label={t(FIELDS.followersNumber)}>
            <Input
              id="audience-rule-followers"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="1000"
              data-testid={`${prefix}-value`}
              defaultValue={rule.value}
              onChange={(event) =>
                onChange({ ...rule, value: wholeNumber(event.target.value, 0, 0) })
              }
              className="max-w-40"
            />
          </Field>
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
  }
}
