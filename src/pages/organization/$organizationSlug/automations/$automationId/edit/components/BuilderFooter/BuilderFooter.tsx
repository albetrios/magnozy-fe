import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import { statusHintKey } from './footer-hint.ts';

/**
 * Props for the builder's footer: status, the first go-live problem, save state, and the
 * close, save and go-live handlers.
 */
export interface BuilderFooterProps {
  status: 'draft' | 'live' | 'paused';
  /** The first go-live problem's words, or `null` when ready. */
  issue: string | null;
  saving: boolean;
  /** Viewers see only Close (D8). */
  canWrite: boolean;
  onClose: () => void;
  onSave: () => void;
  /** Go live from the footer — shown only below 768px (D6; the header has it above). */
  onGoLive?: () => void;
}

/**
 * The builder's sticky footer: Close (outline), the hint (the first go-live problem in the
 * danger colour, else what Save does — `aria-live`), and Save draft / Save changes.
 */
export function BuilderFooter({
  status,
  issue,
  saving,
  canWrite,
  onClose,
  onSave,
  onGoLive,
}: BuilderFooterProps) {
  const { t } = useTranslation(BUILDER_NS);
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
        className="min-h-12 rounded-xl max-md:flex-1"
      >
        {t(KEYS.footer.close)}
      </Button>
      <p
        aria-live="polite"
        data-testid={IDS.hint}
        className={cn(
          'min-w-0 flex-1 text-[0.8125rem] max-md:order-first max-md:basis-full',
          issue ? 'text-destructive' : 'text-muted-foreground',
        )}
      >
        {canWrite ? (issue ?? t(statusHintKey(status))) : null}
      </p>
      {canWrite ? (
        <Button
          type="button"
          data-testid={IDS.save}
          disabled={saving}
          aria-busy={saving}
          onClick={onSave}
          className="min-h-12 rounded-xl max-md:flex-1"
        >
          {saving ? t(KEYS.footer.saving) : saveLabel}
        </Button>
      ) : null}
      {canWrite && onGoLive && status !== 'live' ? (
        <Button
          type="button"
          disabled={saving}
          data-testid={IDS.goLiveFooter}
          onClick={onGoLive}
          className="bg-success text-success-foreground hover:bg-success/90 min-h-12 basis-full rounded-xl md:hidden"
        >
          {t(KEYS.footer.goLive)}
        </Button>
      ) : null}
    </footer>
  );
}
