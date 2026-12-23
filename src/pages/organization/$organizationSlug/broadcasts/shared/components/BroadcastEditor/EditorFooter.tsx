import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { BottomSheetFooter } from '@/shared/components/BottomSheet/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Calendar, Send } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from '../../../broadcasts.constants.ts';
import type { TimingChoice } from '../../broadcast-editor-model.ts';

const KEYS = BROADCASTS_KEYS.editor.footer;

/**
 * The editor's footer (broadcast-editor.md › Footer): the live hint (red
 * with the first error), Save draft, and Send now or Schedule — which reads
 * disabled while anything is missing, with the missing parts as its tooltip.
 */
export function EditorFooter({
  hint,
  hintIsError,
  timing,
  ready,
  missing,
  busy,
  canSend = true,
  onSaveDraft,
  onSubmit,
}: {
  hint: string;
  hintIsError: boolean;
  timing: TimingChoice;
  ready: boolean;
  /** "Fill in a name, … first" — the tooltip while not ready. */
  missing: string;
  busy: 'draft' | 'send' | null;
  /** Off once the broadcast started (#17) or was cancelled while the editor was open: only Save draft is left. */
  canSend?: boolean;
  onSaveDraft: () => void;
  onSubmit: () => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const PrimaryIcon = timing === 'now' ? Send : Calendar;
  return (
    <BottomSheetFooter className="justify-between gap-3 max-md:grid max-md:grid-cols-[2fr_3fr]">
      <p
        aria-live="polite"
        data-testid={BROADCASTS_TEST_IDS.hint}
        className={cn(
          'text-caption me-auto min-w-0 max-md:col-span-2',
          hintIsError ? 'text-destructive font-semibold' : 'text-muted-foreground',
        )}
      >
        {hint}
      </p>
      <Button
        type="button"
        variant="outline"
        data-testid={BROADCASTS_TEST_IDS.saveDraft}
        isLoading={busy === 'draft'}
        disabled={busy !== null}
        onClick={onSaveDraft}
        className="min-h-11 rounded-xl"
      >
        {t(KEYS.saveDraft)}
      </Button>
      {canSend ? (
        <Button
          type="button"
          data-testid={BROADCASTS_TEST_IDS.submit}
          aria-disabled={!ready}
          title={ready ? undefined : missing}
          isLoading={busy === 'send'}
          disabled={busy !== null}
          onClick={onSubmit}
          variant={ready ? 'default' : 'secondary'}
          className={cn(
            'min-h-11 rounded-xl',
            !ready && 'bg-muted text-muted-foreground hover:bg-muted',
          )}
        >
          <PrimaryIcon aria-hidden />
          {timing === 'now' ? t(KEYS.sendNow) : t(KEYS.schedule)}
        </Button>
      ) : null}
    </BottomSheetFooter>
  );
}
