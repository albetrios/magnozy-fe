import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { suggestAutomationText } from '@/shared/api/ai-writer-api.ts';
import type { AiWriterTarget } from '@/shared/api/ai-writer-contracts.ts';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { notifyError } from '@/shared/errors/errorHandler.ts';
import { useAiWriter } from '@/shared/hooks/useAiWriter/index.ts';
import { Sparkles } from '@/shared/icons/index.ts';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import type { BuilderValues } from '../../edit.contracts.ts';

/** Props for an AI button: what it writes and where the suggestions go. */
export interface AiButtonProps {
  target: AiWriterTarget;
  onSuggest: (suggestions: readonly string[]) => void;
  disabled?: boolean;
}

/**
 * The 32×32 lilac AI button (Lucide `sparkles`, automation-builder.md › Interactive states):
 * asks magnozy-be's AI writer for suggestions for the automation's way to start (its name as
 * context), shows a spinner while it writes, then hands them to its section. Hidden once
 * magnozy-be says the writer is off, not allowed or on a personal organization.
 */
export function AiButton({ target, onSuggest, disabled }: AiButtonProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { control } = useFormContext<BuilderValues>();
  const [triggerType, name] = useWatch({ control, name: ['triggerType', 'name'] });
  const ai = useAiWriter();
  const [busy, setBusy] = useState(false);
  const label = t(KEYS.ai[target]);
  const run = async () => {
    setBusy(true);
    try {
      const suggestions = await ai.write(() =>
        suggestAutomationText({ target, triggerType, context: name }),
      );
      if (suggestions) onSuggest(suggestions);
    } catch (error) {
      notifyError(error);
    } finally {
      setBusy(false);
    }
  };
  if (!ai.available) return null;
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
      className="from-tone-lavender to-tone-blush text-foreground border-foreground/20 flex size-8 flex-none items-center justify-center rounded-sm border bg-linear-to-br hover:brightness-95 disabled:opacity-60"
    >
      {busy ? (
        <Spinner className="size-4" />
      ) : (
        <Sparkles aria-hidden className="size-4" />
      )}
    </button>
  );
}
