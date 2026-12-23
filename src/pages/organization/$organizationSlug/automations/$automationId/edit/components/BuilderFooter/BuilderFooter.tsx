import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Zap } from '@/shared/icons/index.ts';

import type { DisplayStatus } from '../../../../shared/automation-contracts.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import { footerHintKey } from './footer-hint.ts';

/**
 * Props for the builder's footer: status, the first go-live problem, save state, and the
 * close, save and go-live handlers.
 */
export interface BuilderFooterProps {
  /** The stored status: which buttons there are, and what Save is called. */
  status: 'draft' | 'live' | 'paused';
  /** The status shown: the hint's words and colour — Stopped wins over Live (#25). */
  shownStatus: DisplayStatus;
  /** The first go-live problem's words, or `null` when ready. */
  issue: string | null;
  /**
   * The name is still empty: Save greys out and the hint says "Name your automation to save
   * it" (red once `flagged`); Go live stays enabled and says why when pressed (prototype).
   */
  nameMissing?: boolean;
  /**
   * A save or go-live was tried: only then does the hint turn the danger colour (the
   * prototype keeps it grey until the first press).
   */
  flagged?: boolean;
  /**
   * The first problem blocks saving at all (One post with none picked, or a pasted post or story
   * ID that is no ID): the hint is red at once and Save is disabled, as in the prototype ("Select a post for this scope").
   */
  saveBlocked?: boolean;
  saving: boolean;
  /** Viewers see only Close (D8). */
  canWrite: boolean;
  onClose: () => void;
  onSave: () => void;
  /** Go live from the footer — shown only below 768px (D6; the header has it above). */
  onGoLive?: () => void;
}

/** Pure: the hint's colour — a blocking problem or a stop in red, the live hint green, else muted. */
function hintTone(blocked: boolean, status: DisplayStatus): string {
  if (blocked || status === 'stopped') return 'text-destructive';
  return status === 'live' ? 'text-success' : 'text-muted-foreground';
}

/** Pure: the hint is red for a save-blocking problem at once, else once a press was tried. */
function hintIsRed(state: {
  saveBlocked: boolean;
  flagged: boolean;
  issue: string | null;
  nameMissing: boolean;
}): boolean {
  return (
    state.saveBlocked || (state.flagged && (state.issue !== null || state.nameMissing))
  );
}

/**
 * Go live in the footer — below 768px only (D6: the header carries it above). It stays
 * enabled while the name is empty, as in the prototype: pressing it says why.
 */
function FooterGoLive({ saving, onGoLive }: { saving: boolean; onGoLive: () => void }) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <Button
      type="button"
      disabled={saving}
      data-testid={IDS.goLiveFooter}
      onClick={onGoLive}
      className="bg-success text-success-foreground hover:bg-success/90 min-h-11 rounded-md px-5 text-sm font-bold max-md:flex-1 md:hidden"
    >
      <Zap aria-hidden />
      {t(KEYS.footer.goLive)}
    </Button>
  );
}

/**
 * The builder's sticky footer: Close (outline), the hint (the first go-live problem in the
 * danger colour, else what Save does — `aria-live`), and Save draft / Save changes.
 */
export function BuilderFooter({
  status,
  shownStatus,
  issue,
  nameMissing = false,
  flagged = false,
  saveBlocked = false,
  saving,
  canWrite,
  onClose,
  onSave,
  onGoLive,
}: BuilderFooterProps) {
  const { t } = useTranslation(BUILDER_NS);
  const muted = nameMissing
    ? 'bg-muted text-muted-foreground hover:bg-muted shadow-none'
    : '';
  const hintKey = footerHintKey({
    canWrite,
    nameMissing,
    hasIssue: issue !== null,
    status: shownStatus,
  });
  const shownIssue = canWrite ? issue : null;
  const hint = hintKey === null ? shownIssue : t(hintKey);
  const saveLabel =
    status === 'live' ? t(KEYS.footer.saveChanges) : t(KEYS.footer.saveDraft);
  return (
    <footer
      data-slot="builder-footer"
      className="border-border bg-card flex flex-none flex-wrap items-center gap-3 border-t px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0rem))] md:px-6"
    >
      <Button
        type="button"
        variant="outline"
        data-testid={IDS.footerClose}
        onClick={onClose}
        className="min-h-11 rounded-md px-4 text-sm font-bold"
      >
        {t(KEYS.footer.close)}
      </Button>
      <p
        aria-live="polite"
        data-testid={IDS.hint}
        className={cn(
          'min-w-0 flex-1 text-[0.8125rem] max-md:order-first max-md:basis-full',
          hintTone(hintIsRed({ saveBlocked, flagged, issue, nameMissing }), shownStatus),
        )}
      >
        {hint}
      </p>
      {canWrite ? (
        <Button
          type="button"
          data-testid={IDS.save}
          disabled={saving || saveBlocked}
          aria-busy={saving}
          aria-disabled={nameMissing || undefined}
          onClick={onSave}
          className={cn(
            'min-h-11 rounded-md px-5 text-sm font-bold max-md:flex-1',
            muted,
          )}
        >
          {saving ? t(KEYS.footer.saving) : saveLabel}
        </Button>
      ) : null}
      {canWrite && onGoLive && status !== 'live' ? (
        <FooterGoLive saving={saving} onGoLive={onGoLive} />
      ) : null}
    </footer>
  );
}
