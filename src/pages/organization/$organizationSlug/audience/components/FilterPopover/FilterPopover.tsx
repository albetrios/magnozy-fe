import { useTranslation } from 'react-i18next';

import { CountBadge } from '@/shared/components/Cells/CountBadge/index.ts';
import { ResponsivePopover } from '@/shared/components/ResponsivePopover/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  type AppIcon,
  ChevronLeft,
  Clock,
  Funnel,
  Heart,
  Mail,
  Phone,
  Plus,
  Tag,
  UserPlus,
  Users,
  Zap,
} from '@/shared/icons/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
  audienceRuleTestId,
} from '../../audience.constants.ts';
import type { ContactTag } from '../../shared/audience-contracts.ts';
import {
  type AudienceRule,
  newRule,
  RULE_KINDS,
  type RuleKind,
  upsertRule,
} from '../../shared/audience-filters.ts';
import { RuleEditor } from './RuleEditor.tsx';

/** Each rule's 14px icon (audience.md › Icons: property rules). */
const RULE_ICONS: Record<RuleKind, AppIcon> = {
  email: Mail,
  phone: Phone,
  followsYou: UserPlus,
  youFollow: Heart,
  inFlow: Zap,
  followers: Users,
  tags: Tag,
  firstSeen: Clock,
};

/**
 * The funnel button and its popover (audience.md › Filter popover): pick a
 * rule, then set it — two levels, a back arrow between them. A rule applies
 * as it changes; "Remove filter" drops it, "Done" closes. Below 768px the
 * popover is a bottom sheet.
 */
export function FilterPopover({
  rules,
  tags,
  onRulesChange,
  open,
  onOpenChange,
  editing,
  onEditingChange,
  onCreateProperty,
}: {
  rules: readonly AudienceRule[];
  tags: readonly ContactTag[];
  onRulesChange: (rules: AudienceRule[]) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The rule being set, or `null` for the list of rules. */
  editing: RuleKind | null;
  onEditingChange: (kind: RuleKind | null) => void;
  /** The list's last row, "+ Create custom property" (writers; audience.md › Filter). */
  onCreateProperty?: () => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const active = rules.find((rule) => rule.kind === editing) ?? null;
  const label =
    rules.length > 0
      ? t(AUDIENCE_KEYS.toolbar.filterOn, { count: rules.length })
      : t(AUDIENCE_KEYS.toolbar.filter);

  const pick = (kind: RuleKind) => {
    if (!rules.some((rule) => rule.kind === kind))
      onRulesChange([...rules, newRule(kind)]);
    onEditingChange(kind);
  };

  return (
    <ResponsivePopover
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) onEditingChange(null);
      }}
      label={t(AUDIENCE_KEYS.rules.popover)}
      align="start"
      className="w-[min(36.25rem,calc(100vw-2.5rem))] p-4"
      trigger={
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          aria-label={label}
          title={label}
          data-testid={AUDIENCE_TEST_IDS.filter}
          className="relative rounded-xl"
        >
          <Funnel aria-hidden />
          {rules.length > 0 ? (
            <CountBadge count={rules.length} className="absolute -end-1.5 -top-1.5" />
          ) : null}
        </Button>
      }
    >
      {active ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t(AUDIENCE_KEYS.rules.back)}
              data-testid={AUDIENCE_TEST_IDS.ruleBack}
              onClick={() => onEditingChange(null)}
            >
              <ChevronLeft aria-hidden className="rtl:rotate-180" />
            </Button>
            <h3 className="font-heading text-base font-semibold">
              {t(AUDIENCE_KEYS.rules.kinds[active.kind])}
            </h3>
          </div>
          <RuleEditor
            key={active.kind}
            rule={active}
            tags={tags}
            onChange={(rule) => onRulesChange(upsertRule(rules, rule))}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              data-testid={AUDIENCE_TEST_IDS.ruleRemove}
              onClick={() => {
                onRulesChange(rules.filter((rule) => rule.kind !== active.kind));
                onEditingChange(null);
              }}
            >
              {t(AUDIENCE_KEYS.rules.remove)}
            </Button>
            <Button
              type="button"
              data-testid={AUDIENCE_TEST_IDS.ruleDone}
              onClick={() => onOpenChange(false)}
            >
              {t(AUDIENCE_KEYS.rules.done)}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <h3 className="text-muted-foreground text-micro font-mono tracking-wider uppercase">
            {t(AUDIENCE_KEYS.rules.group)}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {RULE_KINDS.map((kind) => {
              const Icon = RULE_ICONS[kind];
              const on = rules.some((rule) => rule.kind === kind);
              return (
                <Button
                  key={kind}
                  type="button"
                  variant={on ? 'default' : 'outline'}
                  size="sm"
                  aria-pressed={on}
                  data-testid={audienceRuleTestId(kind)}
                  onClick={() => pick(kind)}
                  className="rounded-xl"
                >
                  <Icon aria-hidden className="size-3.5" />
                  {t(AUDIENCE_KEYS.rules.kinds[kind])}
                </Button>
              );
            })}
          </div>
          {onCreateProperty ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-link self-start rounded-xl border-dashed"
              onClick={() => {
                onOpenChange(false);
                onCreateProperty();
              }}
            >
              <Plus aria-hidden className="size-3.5" />
              {t(AUDIENCE_KEYS.more.createProperty)}
            </Button>
          ) : null}
        </div>
      )}
    </ResponsivePopover>
  );
}
