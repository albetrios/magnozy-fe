import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Zap } from '@/shared/icons/index.ts';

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
  status: 'draft' | 'live' | 'paused';
  /** The first go-live problem's words, or `null` when ready. */
  issue: string | null;
  /**
   * The name is still empty: the prototype greys Save and Go live and says "Name your
   * automation to save it" in the muted colour (they stay clickable and say why).
   */
  nameMissing?: boolean;
  saving: boolean;
  /** Viewers see only Close (D8). */
  canWrite: boolean;
  onClose: () => void;
  onSave: () => void;
  /** Go live from the footer — shown only below 768px (D6; the header has it above). */
  onGoLive?: () => void;
}

/** Pure: the hint's colour — a blocking problem in red, the live hint green, else muted. */
function hintTone(blocked: boolean, status: BuilderFooterProps['status']): string {
  if (blocked) return 'text-destructive';
  return status === 'live' ? 'text-success' : 'text-muted-foreground';
}

/** Go live in the footer — below 768px only (D6: the header carries it above). */
function FooterGoLive({
  saving,
  muted,
  onGoLive,
}: {
  saving: boolean;
  /** The greyed look while the name is empty (still clickable: it says why). */
  muted: string;
  onGoLive: () => void;
}) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <Button
      type="button"
      disabled={saving}
      aria-disabled={muted ? true : undefined}
      data-testid={IDS.goLiveFooter}
      onClick={onGoLive}
      className={cn(
        'bg-success text-success-foreground hover:bg-success/90 min-h-12 rounded-xl max-md:flex-1 md:hidden',
        muted,
      )}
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
  issue,
  nameMissing = false,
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
    status,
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
        className="min-h-12 rounded-xl"
      >
        {t(KEYS.footer.close)}
      </Button>
      <p
        aria-live="polite"
        data-testid={IDS.hint}
        className={cn(
          'min-w-0 flex-1 text-[0.8125rem] max-md:order-first max-md:basis-full',
          hintTone(issue !== null && !nameMissing, status),
        )}
      >
        {hint}
      </p>
      {canWrite ? (
        <Button
          type="button"
          data-testid={IDS.save}
          disabled={saving}
          aria-busy={saving}
          aria-disabled={nameMissing || undefined}
          onClick={onSave}
          className={cn('min-h-12 rounded-xl max-md:flex-1', muted)}
        >
          {saving ? t(KEYS.footer.saving) : saveLabel}
        </Button>
      ) : null}
      {canWrite && onGoLive && status !== 'live' ? (
        <FooterGoLive saving={saving} muted={muted} onGoLive={onGoLive} />
      ) : null}
    </footer>
  );
}
