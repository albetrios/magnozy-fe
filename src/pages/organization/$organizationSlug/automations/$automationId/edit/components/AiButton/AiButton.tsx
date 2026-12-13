import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { notifyError } from '@/shared/errors/errorHandler.ts';
import { Sparkles } from '@/shared/icons/index.ts';

import { type AiTarget, suggestWithAi } from '../../edit.api.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';

/** Props for an AI button: what it writes and where the suggestions go. */
export interface AiButtonProps {
  target: AiTarget;
  onSuggest: (suggestions: readonly string[]) => void;
  disabled?: boolean;
}

/**
 * The 32×32 lilac AI button (Lucide `sparkles`, automation-builder.md › Interactive states):
 * asks for suggestions, shows a spinner while it writes, then hands them to its section.
 */
export function AiButton({ target, onSuggest, disabled }: AiButtonProps) {
  const { t } = useTranslation(BUILDER_NS);
  const [busy, setBusy] = useState(false);
  const label = t(KEYS.ai[target]);
  const run = async () => {
    setBusy(true);
    try {
      onSuggest(await suggestWithAi(target));
    } catch (error) {
      notifyError(error);
    } finally {
      setBusy(false);
    }
  };
  return (
    <button
      type="button"
      data-slot="icon-button"
      data-testid={IDS.ai(target)}
      aria-label={busy ? t(KEYS.ai.writing) : label}
      title={label}
      aria-busy={busy}
      disabled={disabled || busy}
      onClick={() => void run()}
      className="bg-tone-lavender text-tone-lavender-foreground border-tone-lavender-foreground/20 flex size-8 flex-none items-center justify-center rounded-lg border hover:brightness-95 disabled:opacity-60"
    >
      {busy ? (
        <Spinner className="size-4" />
      ) : (
        <Sparkles aria-hidden className="size-4" />
      )}
    </button>
  );
}
