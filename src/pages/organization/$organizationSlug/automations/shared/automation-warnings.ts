import { z } from 'zod';

import { notify } from '@/shared/notify/index.ts';

/*
 * What magnozy-be warns about when an automation goes live, is saved while live or is restored
 * (`meta.warnings`, AU-T1): another live automation uses the same word, a private account, a
 * changed link name. Never a refusal — the write landed.
 */

/** How long a warning stays: it names an automation and a word, so it takes longer to read. */
const WARNING_TOAST_MS = 10_000;

/** `meta` as the warnings sit in it; read loosely, so a shape it does not know hides nothing else. */
const warningsMetaSchema = z.object({
  warnings: z.array(z.object({ detail: z.string() })),
});

/** Pure: each warning's words, translated by magnozy-be, whatever its reason; `[]` for none. */
export function automationWarningsOf(meta: unknown): string[] {
  const parsed = warningsMetaSchema.safeParse(meta);
  return parsed.success ? parsed.data.warnings.map(({ detail }) => detail) : [];
}

/**
 * Shows the warnings in one toast, a line each: toasts pile up with only the last one readable, so
 * one toast per warning would hide the rest. A later write's warnings replace it.
 */
export function notifyWarnings(warnings: readonly string[]): void {
  if (warnings.length === 0) return;
  notify.warning(warnings.join('\n'), {
    id: 'automation-warnings',
    duration: WARNING_TOAST_MS,
  });
}
