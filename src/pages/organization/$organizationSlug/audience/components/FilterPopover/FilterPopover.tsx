import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { CountBadge } from '@/shared/components/Cells/CountBadge/index.ts';
import { ResponsivePopover } from '@/shared/components/ResponsivePopover/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  type AppIcon,
  ArrowRight,
  Check,
  ChevronLeft,
  Clock,
  Funnel,
  Hash,
  Heart,
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Rows,
  Tag,
  User,
  UserPlus,
  Users,
  Zap,
} from '@/shared/icons/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
  AUDIENCE_TOOL_TILE_CLASS,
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
  CONTACT_RULE_KINDS,
  ENGAGEMENT_KINDS,
  type FixedRuleKind,
  isPropertyKind,
  newPropertyRule,
  newRule,
  type RuleKind,
  upsertRule,
} from '../../shared/audience-filters.ts';
import { RuleEditor } from './RuleEditor.tsx';

/** Each rule's 14px icon (audience.md › Icons: property rules). */
const RULE_ICONS: Record<FixedRuleKind, AppIcon> = {
  engAny: Zap,
  engMessage: MessageCircle,
  engComment: MessageCircle,
  engClick: ArrowRight,
  firstSeen: UserPlus,
  engForm: Mail,
  engAuto: Zap,
  username: User,
  email: Mail,
  phone: Phone,
  followers: Users,
  followsYou: UserPlus,
  youFollow: Heart,
  sourceAutomation: Zap,
  tags: Tag,
  inFlow: Clock,
};

/** A custom property's icon, by its type. */
const PROPERTY_ICONS: Record<ContactProperty['type'], AppIcon> = {
  text: Pencil,
  number: Hash,
  date: Clock,
  yes_no: Check,
  one_of: Rows,
};

/** One pick chip of the first level (32px, inverted once its rule is on). */
function PickChip({
  icon: Icon,
  label,
  on,
  testId,
  onClick,
}: {
  icon: AppIcon;
  label: string;
  on: boolean;
  testId: string;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant={on ? 'default' : 'outline'}
      size="sm"
      aria-pressed={on}
      data-testid={testId}
      onClick={onClick}
      data-slot="pill"
      className="rounded-full"
    >
      <Icon aria-hidden className="size-3.5" />
      {label}
    </Button>
  );
}

/** One group of the first level: a mono caps title, then its chips. */
function PickGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-muted-foreground text-micro font-mono tracking-wider uppercase">
        {title}
      </h3>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </section>
  );
}

/** The rule being set: its header icon and title (a custom property names itself). */
function activeHeading(
  active: AudienceRule | null,
  properties: readonly ContactProperty[],
  t: (key: string) => string,
): { ActiveIcon: AppIcon | null; activeTitle: string } {
  if (!active) return { ActiveIcon: null, activeTitle: '' };
  if (!isPropertyKind(active.kind)) {
    return {
      ActiveIcon: RULE_ICONS[active.kind],
      activeTitle: t(AUDIENCE_KEYS.rules.kinds[active.kind]),
    };
  }
  const property = properties.find(({ id }) => `prop-${id}` === active.kind);
  return {
    ActiveIcon: PROPERTY_ICONS[property?.type ?? 'text'],
    activeTitle: 'label' in active ? active.label : '',
  };
}

/**
 * The funnel button and its popover (audience.md › Filter popover): pick a
 * rule, then set it — two levels, a back arrow between them. A rule applies
 * as it changes; "Remove filter" drops it, "Done" closes. Below 768px the
 * popover is a bottom sheet.
 */
export function FilterPopover({
  rules,
  tags,
  properties = [],
  automations = [],
  media = [],
  onRulesChange,
  open,
  onOpenChange,
  editing,
  onEditingChange,
  onCreateProperty,
}: {
  rules: readonly AudienceRule[];
  tags: readonly ContactTag[];
  /** The account's custom properties (the "Custom properties" group). */
  properties?: readonly ContactProperty[];
  /** The account's automations (the Automation pickers). */
  automations?: readonly AutomationName[];
  /** The account's latest posts and reels (the "Commented" rule's post picker). */
  media?: readonly InstagramMedia[];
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

  const pick = (kind: FixedRuleKind) => {
    if (!rules.some((rule) => rule.kind === kind))
      onRulesChange([...rules, newRule(kind)]);
    onEditingChange(kind);
  };
  const pickProperty = (property: ContactProperty) => {
    const rule = newPropertyRule(property);
    if (!rules.some((current) => current.kind === rule.kind))
      onRulesChange([...rules, rule]);
    onEditingChange(rule.kind);
  };
  const { ActiveIcon, activeTitle } = activeHeading(active, properties, t);
  const showCustom = onCreateProperty !== undefined || properties.length > 0;

  return (
    <ResponsivePopover
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) onEditingChange(null);
      }}
      label={t(AUDIENCE_KEYS.rules.popover)}
      align="start"
      bareSheet
      className="w-[min(36.25rem,calc(100vw-2.5rem))] p-4"
      trigger={
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          aria-label={label}
          title={label}
          data-testid={AUDIENCE_TEST_IDS.filter}
          className={cn(
            AUDIENCE_TOOL_TILE_CLASS,
            'relative',
            // A filter on tints the trigger (prototype): the audience is narrowed.
            rules.length > 0 &&
              'bg-tone-lavender text-tone-lavender-foreground border-tone-lavender-border hover:bg-tone-lavender/80',
          )}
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
              variant="outline"
              size="icon-sm"
              aria-label={t(AUDIENCE_KEYS.rules.back)}
              data-testid={AUDIENCE_TEST_IDS.ruleBack}
              onClick={() => onEditingChange(null)}
              // The phone sheet's back is the prototype's 40px bordered tile, 12px corners (iconBtn).
              className="max-md:size-10 max-md:rounded-md"
            >
              <ChevronLeft aria-hidden className="rtl:rotate-180" />
            </Button>
            {ActiveIcon ? (
              <span
                aria-hidden
                // On the phone sheet, the prototype's tile (aud.cfg.ico): a 32px rounded square,
                // 10px corners, in the soft accent with a 15px glyph.
                className="bg-tone-lavender text-tone-lavender-foreground max-md:bg-accent max-md:text-accent-foreground flex size-8 flex-none items-center justify-center rounded-lg max-md:rounded-sm"
              >
                <ActiveIcon className="size-4 max-md:size-3.75" />
              </span>
            ) : null}
            <h3 className="font-heading text-base font-semibold">{activeTitle}</h3>
          </div>
          <RuleEditor
            key={active.kind}
            rule={active}
            tags={tags}
            automations={automations}
            media={media}
            properties={properties}
            onChange={(rule) => onRulesChange(upsertRule(rules, rule))}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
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
        <div className="flex flex-col gap-4">
          <PickGroup title={t(AUDIENCE_KEYS.rules.groups.engagement)}>
            {ENGAGEMENT_KINDS.map((kind) => (
              <PickChip
                key={kind}
                icon={RULE_ICONS[kind]}
                label={t(AUDIENCE_KEYS.rules.kinds[kind])}
                on={rules.some((rule) => rule.kind === kind)}
                testId={audienceRuleTestId(kind)}
                onClick={() => pick(kind)}
              />
            ))}
          </PickGroup>
          <PickGroup title={t(AUDIENCE_KEYS.rules.groups.contact)}>
            {CONTACT_RULE_KINDS.map((kind) => (
              <PickChip
                key={kind}
                icon={RULE_ICONS[kind]}
                label={t(AUDIENCE_KEYS.rules.kinds[kind])}
                on={rules.some((rule) => rule.kind === kind)}
                testId={audienceRuleTestId(kind)}
                onClick={() => pick(kind)}
              />
            ))}
          </PickGroup>
          {showCustom ? (
            <PickGroup title={t(AUDIENCE_KEYS.rules.groups.custom)}>
              {properties.map((property) => (
                <PickChip
                  key={property.id}
                  icon={PROPERTY_ICONS[property.type]}
                  label={property.label}
                  on={rules.some((rule) => rule.kind === `prop-${property.id}`)}
                  testId={audienceRuleTestId(`prop-${property.key}`)}
                  onClick={() => pickProperty(property)}
                />
              ))}
              {onCreateProperty ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  data-slot="pill"
                  className="border-tone-lavender-foreground/60 text-tone-lavender-foreground hover:bg-tone-lavender/45 hover:text-tone-lavender-foreground rounded-full border-[1.5px] border-dashed"
                  onClick={() => {
                    onOpenChange(false);
                    onCreateProperty();
                  }}
                >
                  <Plus aria-hidden className="size-3.5" />
                  {t(AUDIENCE_KEYS.more.createProperty)}
                </Button>
              ) : null}
            </PickGroup>
          ) : null}
        </div>
      )}
    </ResponsivePopover>
  );
}
