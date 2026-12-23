import { type ReactNode, use } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Check, Download, Tag, Trash, X } from '@/shared/icons/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
} from '../../audience.constants.ts';
import type { Contact } from '../../shared/audience-contracts.ts';
import { PhoneSelectContext, type PhoneSelection } from './phone-select-context.ts';
import type { usePhoneSelection } from './usePhoneSelection.ts';

/** What the phone selection hook gives. */
type PhoneSelectionState = ReturnType<typeof usePhoneSelection>;

/** Gives the cards the phone selection. */
export function PhoneSelectProvider({
  value,
  children,
}: {
  value: PhoneSelection;
  children: ReactNode;
}) {
  return <PhoneSelectContext value={value}>{children}</PhoneSelectContext>;
}

/**
 * A card's box while Select mode is on (phones only). The card itself is the
 * control — a tap toggles it — so the box is a picture with a spoken state.
 */
export function PhoneSelectBox({ id }: { id: string }) {
  const { t } = useTranslation(AUDIENCE_NS);
  const { active, selected } = use(PhoneSelectContext);
  if (!active) return null;
  const checked = selected.has(id);
  return (
    <span
      className={cn(
        'flex size-6 shrink-0 items-center justify-center rounded-xs border-2 md:hidden',
        checked
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-foreground/40',
      )}
    >
      {checked ? <Check aria-hidden className="size-4" /> : null}
      {checked ? (
        <span className="sr-only">{t(AUDIENCE_KEYS.select.selected, { count: 1 })}</span>
      ) : null}
    </span>
  );
}

/**
 * "{N} people" with the Select / Done toggle (phones) — the toggle only for a member allowed
 * at least one of the bar's actions.
 */
export function PhoneSelectHeader({
  label,
  selection,
  selectable,
}: {
  /** `null` while there are no cards: nothing shows. */
  label: string | null;
  selection: PhoneSelectionState;
  /** Tag, Export or Delete is allowed: without one there is nothing to select for. */
  selectable: boolean;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  if (label === null) return null;
  const { active, toggleMode: onToggle } = selection;
  return (
    <div className="flex items-center justify-between gap-2 px-1 pb-3 md:hidden">
      <p className="text-muted-foreground text-sm font-semibold">{label}</p>
      {selectable ? (
        <Button
          type="button"
          size="sm"
          variant={active ? 'default' : 'outline'}
          aria-pressed={active}
          data-testid={AUDIENCE_TEST_IDS.selectToggle}
          className={cn(
            // Prototype: a 44px card button with the ink edge and the hard shadow.
            'border-hard min-h-11 rounded-xl border-[1.5px] px-4 font-bold shadow-(--elevation-hard)',
            active ? 'bg-night text-night-foreground' : 'bg-card',
          )}
          onClick={onToggle}
        >
          {t(active ? AUDIENCE_KEYS.select.done : AUDIENCE_KEYS.select.select)}
        </Button>
      ) : null}
    </div>
  );
}

/** One of the bar's three actions. */
function BarAction({
  label,
  icon: Icon,
  disabled,
  onClick,
  destructive,
}: {
  label: string;
  icon: typeof Tag;
  disabled: boolean;
  onClick: () => void;
  destructive?: boolean;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'border-night-foreground/20 text-night-foreground hover:bg-night-foreground/15 hover:text-night-foreground h-12 flex-1 gap-2 rounded-xl border',
        !disabled && !destructive && 'bg-night-foreground/15',
        destructive && 'text-destructive hover:text-destructive',
      )}
    >
      <Icon aria-hidden className="size-4" />
      {label}
    </Button>
  );
}

/**
 * The floating bar while Select mode is on (phones): "Tap people to select"
 * or "{N} selected", Select all / none, × to leave, then Tag, Export, Delete —
 * each only for a member allowed to do it (Export: Owner and Admin).
 * It hides the dock (`data-hide-dock`) while it shows.
 */
export function PhoneSelectBar({
  selection,
  total,
  canTag,
  canDelete,
  canExport,
  onTag,
  onExport,
  onDelete,
}: {
  selection: PhoneSelectionState;
  total: number;
  canTag: boolean;
  canDelete: boolean;
  /** `contact:export` (Owner and Admin): without it the bar offers no Export. */
  canExport: boolean;
  onTag: (contacts: readonly Contact[]) => void;
  onExport: (contacts: readonly Contact[]) => void;
  onDelete: (contacts: readonly Contact[]) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  if (!selection.active) return null;
  const { selectAll: onSelectAll, selectNone: onSelectNone, close: onClose } = selection;
  const count = selection.selected.size;
  const picked = selection.selectedContacts;
  const none = count === 0;
  const all = total > 0 && count === total;
  return (
    <section
      aria-label={t(AUDIENCE_KEYS.select.barLabel)}
      data-hide-dock
      data-testid={AUDIENCE_TEST_IDS.selectBar}
      className="bg-night text-night-foreground animate-fade-in z-page fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] flex flex-col gap-3 rounded-3xl p-4 shadow-(--elevation-hard) md:hidden"
    >
      <div className="flex items-center gap-3">
        <p aria-live="polite" className="flex-1 truncate text-sm font-semibold">
          {none
            ? t(AUDIENCE_KEYS.select.tapToSelect)
            : t(AUDIENCE_KEYS.select.selected, { count })}
        </p>
        <button
          type="button"
          className="text-caption font-semibold underline underline-offset-4"
          onClick={all ? onSelectNone : onSelectAll}
        >
          {all
            ? t(AUDIENCE_KEYS.select.selectNone)
            : t(AUDIENCE_KEYS.select.selectAll, { count: total })}
        </button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t(AUDIENCE_KEYS.select.clear)}
          className="text-night-foreground hover:bg-night-foreground/15 hover:text-night-foreground"
          onClick={onClose}
        >
          <X aria-hidden />
        </Button>
      </div>
      <div className="flex gap-2">
        {canTag ? (
          <BarAction
            label={t(AUDIENCE_KEYS.bulk.tag)}
            icon={Tag}
            disabled={none}
            onClick={() => onTag(picked)}
          />
        ) : null}
        {canExport ? (
          <BarAction
            label={t(AUDIENCE_KEYS.bulk.export)}
            icon={Download}
            disabled={none}
            onClick={() => onExport(picked)}
          />
        ) : null}
        {canDelete ? (
          <BarAction
            label={t(AUDIENCE_KEYS.bulk.delete)}
            icon={Trash}
            disabled={none}
            onClick={() => onDelete(picked)}
            destructive
          />
        ) : null}
      </div>
    </section>
  );
}
