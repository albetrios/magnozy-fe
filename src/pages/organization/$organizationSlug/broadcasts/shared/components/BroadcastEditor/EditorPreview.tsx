import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  Camera,
  ChevronLeft,
  ExternalLink,
  ImageIcon,
  Mic,
  Phone,
} from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from '../../../broadcasts.constants.ts';
import {
  type EditorMessage,
  savedPictureUploadId,
} from '../../broadcast-editor-model.ts';
import { SavedPicture } from './SavedPicture.tsx';

const KEYS = BROADCASTS_KEYS.editor;

/** A bubble's saved picture (a kept image message), or its text — a kept message's kind. */
function BubbleBody({ message }: { message: EditorMessage }) {
  const pictureId = savedPictureUploadId(message.original);
  if (pictureId) return <SavedPicture uploadId={pictureId} className="w-full" />;
  const text = message.original
    ? message.original.kind
    : message.text.trim() && message.text;
  return text ? <p className="px-3 py-2 whitespace-pre-wrap">{text}</p> : null;
}

/**
 * Keys for read-only rows from their content: the content itself, numbered
 * when it repeats (two identical rows stay distinct).
 */
function repeatSafeKeys(contents: readonly string[]): string[] {
  const seen = new Map<string, number>();
  return contents.map((content) => {
    const occurrence = (seen.get(content) ?? 0) + 1;
    seen.set(content, occurrence);
    return `${content}#${String(occurrence)}`;
  });
}

/** A bubble's link buttons that have a title, each with its key. */
function linkRows(message: EditorMessage) {
  const buttons = message.buttons.filter((button) => button.title.trim());
  const keys = repeatSafeKeys(buttons.map((button) => `${button.title}|${button.url}`));
  return buttons.map((button, place) => ({ key: keys[place], button }));
}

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
    (message) => message.original !== null || message.text.trim() || message.image,
  );
  // A bubble's identity is its kind and picture, not its text, so typing does
  // not remount it (and its picture) on every keystroke.
  const bubbleKeys = repeatSafeKeys(
    shown.map(
      (message) => `${message.original?.kind ?? 'text'}|${message.image?.url ?? ''}`,
    ),
  );
  return (
    <aside
      aria-label={t(KEYS.live)}
      data-testid={BROADCASTS_TEST_IDS.editorPreview}
      className={cn(
        'from-accent to-background flex flex-col items-center gap-3.5 overflow-y-auto bg-linear-to-b px-6 pt-6 pb-6',
        className,
      )}
    >
      <span className="text-muted-foreground flex items-center gap-1.5 font-mono text-[0.6875rem] font-semibold tracking-wider uppercase">
        <span aria-hidden className="bg-success size-1.5 rounded-full" />
        {t(KEYS.live)}
      </span>
      {/* The design's one-tab switcher: the dark tab inside a card-coloured frame. */}
      <span data-slot="card" className="bg-card border-border flex rounded-md border p-1">
        <span
          data-slot="pill"
          className="bg-night text-night-foreground rounded-sm px-3.5 py-1.5 text-[0.8125rem] font-semibold"
        >
          {t(KEYS.dm)}
        </span>
      </span>
      {/* The phone: a night bezel around the screen (status bar, chat head, log, composer). */}
      <div
        data-slot="phone"
        className="bg-night border-border-strong relative flex aspect-[9/19] w-full max-w-72.5 flex-none flex-col rounded-4xl border p-2 shadow-(--elevation-hard)"
      >
        {/* The bezel's side buttons: silent switch and volume on the start edge, power on the end. */}
        <span
          aria-hidden
          className="bg-night absolute -start-1 top-[18%] h-6 w-1 rounded-s-xs"
        />
        <span
          aria-hidden
          className="bg-night absolute -start-1 top-[27%] h-10 w-1 rounded-s-xs"
        />
        <span
          aria-hidden
          className="bg-night absolute -start-1 top-[36%] h-10 w-1 rounded-s-xs"
        />
        <span
          aria-hidden
          className="bg-night absolute -end-1 top-[30%] h-14 w-1 rounded-e-xs"
        />
        <div className="bg-background relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl">
          <div
            aria-hidden
            className="text-foreground flex items-center justify-between px-5 pt-2.5 pb-1 text-[0.6875rem] font-semibold"
          >
            <span>9:41</span>
            <span data-slot="pill" className="bg-night h-4.5 w-20 rounded-full" />
            <span className="flex items-end gap-0.5">
              <span className="bg-foreground h-1 w-0.5" />
              <span className="bg-foreground h-1.5 w-0.5" />
              <span className="bg-foreground h-2 w-0.5" />
              <span className="border-foreground ms-1 h-2.5 w-4.5 rounded-xs border p-px">
                <span className="bg-foreground block h-full w-3/4 rounded-xs" />
              </span>
            </span>
          </div>
          <div className="border-border flex items-center gap-2 border-b px-3 py-2">
            <ChevronLeft aria-hidden className="size-4 flex-none rtl:-scale-x-100" />
            <span
              aria-hidden
              data-slot="pill"
              className="bg-tone-butter size-6 flex-none rounded-full"
            />
            <span className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="truncate text-xs font-semibold">sunny.reads</span>
              <span className="text-muted-foreground text-[0.625rem]">
                {t(KEYS.activeNow)}
              </span>
            </span>
            <Phone aria-hidden className="size-4 flex-none" />
            <Camera aria-hidden className="size-4 flex-none" />
          </div>
          <p className="text-muted-foreground py-2 text-center text-[0.625rem]">
            {t(KEYS.today)}
          </p>
          <div className="flex min-h-0 flex-1 flex-col items-start gap-1.5 overflow-y-auto px-3 pb-2 text-xs">
            {shown.length === 0 ? (
              <p className="border-border text-muted-foreground max-w-[85%] rounded-2xl border border-dashed px-3 py-2">
                {t(KEYS.bubblePlaceholder)}
              </p>
            ) : (
              shown.map((message, place) => (
                <div
                  key={bubbleKeys[place]}
                  className="bg-muted flex max-w-[85%] flex-col overflow-hidden rounded-2xl"
                >
                  {message.image ? (
                    <img
                      src={message.image.url}
                      alt=""
                      className="aspect-[4/3] w-full object-cover"
                    />
                  ) : null}
                  <BubbleBody message={message} />
                  {linkRows(message).map(({ key, button }) => (
                    <span
                      key={key}
                      className="border-border text-link flex items-center justify-center gap-1 border-t px-3 py-2 font-semibold"
                    >
                      {button.title}
                      <ExternalLink aria-hidden className="size-3" />
                    </span>
                  ))}
                </div>
              ))
            )}
          </div>
          <div className="flex items-center gap-2 px-2.5 pb-1.5">
            <span
              aria-hidden
              data-slot="pill"
              className="bg-info text-info-foreground inline-flex size-6 flex-none items-center justify-center rounded-full"
            >
              <Camera className="size-3.5" />
            </span>
            <span className="text-muted-foreground flex-1 text-[0.6875rem]">
              {t(KEYS.composer)}
            </span>
            <Mic aria-hidden className="size-3.5 flex-none" />
            <ImageIcon aria-hidden className="size-3.5 flex-none" />
          </div>
          <span
            aria-hidden
            data-slot="pill"
            className="bg-foreground mx-auto mb-1.5 h-1 w-20 rounded-full"
          />
        </div>
      </div>
    </aside>
  );
}
