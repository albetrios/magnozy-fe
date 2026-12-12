import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { ExternalLink } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from '../../../broadcasts.constants.ts';
import type { EditorMessage } from '../../broadcast-editor-model.ts';

const KEYS = BROADCASTS_KEYS.editor;

/**
 * The live "Direct message" preview (broadcast-editor.md › Preview pane): a
 * phone mock whose bubbles mirror the messages as they are typed, with their
 * link buttons; an empty first message shows the placeholder bubble.
 */
export function EditorPreview({
  messages,
  className,
}: {
  messages: readonly EditorMessage[];
  className?: string;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const shown = messages.filter(
    (message) => message.original !== null || message.text.trim(),
  );
  return (
    <aside
      aria-label={t(KEYS.live)}
      data-testid={BROADCASTS_TEST_IDS.editorPreview}
      className={cn(
        'bg-accent flex flex-col items-center gap-3 overflow-y-auto p-6',
        className,
      )}
    >
      <div className="flex w-full items-center justify-between">
        <span className="font-mono text-xs font-semibold uppercase">
          ● {t(KEYS.live)}
        </span>
        <span
          data-slot="pill"
          className="bg-background text-caption rounded-full px-3 py-1 font-semibold"
        >
          {t(KEYS.dm)}
        </span>
      </div>
      <div
        data-slot="phone"
        className="bg-background border-border flex w-full max-w-80 flex-1 flex-col rounded-4xl border p-4"
      >
        <div className="border-border flex flex-col border-b pb-2">
          <span className="text-sm font-semibold">sunny.reads</span>
          <span className="text-caption text-muted-foreground">{t(KEYS.activeNow)}</span>
        </div>
        <p className="text-caption text-muted-foreground py-3 text-center">
          {t(KEYS.today)}
        </p>
        <div className="flex flex-1 flex-col items-start gap-2">
          {shown.length === 0 ? (
            <p className="bg-muted text-muted-foreground max-w-[85%] rounded-2xl px-3 py-2 text-sm">
              {t(KEYS.bubblePlaceholder)}
            </p>
          ) : (
            shown.map((message, index) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: a preview of ordered messages
                key={index}
                className="bg-muted flex max-w-[85%] flex-col overflow-hidden rounded-2xl text-sm"
              >
                <p className="px-3 py-2 whitespace-pre-wrap">
                  {message.original ? message.original.kind : message.text}
                </p>
                {message.buttons
                  .filter((button) => button.title.trim())
                  .map((button, at) => (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: ordered buttons
                      key={at}
                      className="border-border flex items-center justify-center gap-1 border-t px-3 py-2 font-semibold"
                    >
                      {button.title}
                      <ExternalLink aria-hidden className="size-3" />
                    </span>
                  ))}
              </div>
            ))
          )}
        </div>
        <p
          data-slot="pill"
          className="border-border text-muted-foreground mt-3 rounded-full border px-3 py-2 text-sm"
        >
          {t(KEYS.composer)}
        </p>
      </div>
    </aside>
  );
}
