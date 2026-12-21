import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { writeBroadcastMessage } from '@/shared/api/ai-writer-api.ts';
import {
  MESSAGE_IMAGE_CONTENT_TYPES,
  messageMediaProblem,
} from '@/shared/api/uploads-api.ts';
import { OptionSelect } from '@/shared/components/OptionSelect/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { Textarea } from '@/shared/components/ui/textarea.tsx';
import { notifyError } from '@/shared/errors/errorHandler.ts';
import { useAiWriter } from '@/shared/hooks/useAiWriter/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { ImageIcon, LinkIcon, Menu, Sparkles, Trash, X } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  editorLinkTestId,
  editorMessageTestId,
} from '../../../broadcasts.constants.ts';
import {
  type EditorMessage,
  isMessageTooLong,
  LINKS_MAX,
  MESSAGE_TEXT_MAX_BYTES,
  MESSAGE_WAITS,
  savedPictureUploadId,
} from '../../broadcast-editor-model.ts';
import type { BroadcastMessage, LinkButton } from '../../broadcasts-contracts.ts';
import { CardPicture, SavedPicture } from './SavedPicture.tsx';
import { useRowKeys } from './use-row-keys.ts';

const KEYS = BROADCASTS_KEYS.editor.messages;

/** What the AI tool writes for: the broadcast's account (none yet: no AI tool) and its name. */
export interface MessageAiContext {
  accountId: string | null;
  broadcastName: string;
}

/** Why a picked file cannot be a message picture: not png/jpeg, or over its cap. */
function pictureProblem(file: File) {
  if (!(MESSAGE_IMAGE_CONTENT_TYPES as readonly string[]).includes(file.type)) {
    return { reason: 'type' as const };
  }
  return messageMediaProblem(file);
}

/** One link button's two fields and its remove. */
function LinkRow({
  button,
  message,
  index,
  onChange,
  onRemove,
}: {
  button: LinkButton;
  message: number;
  index: number;
  onChange: (next: LinkButton) => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        value={button.title}
        onChange={(event) => onChange({ ...button, title: event.target.value })}
        placeholder={t(KEYS.linkTitle)}
        aria-label={t(KEYS.linkTitle)}
        maxLength={20}
        data-testid={editorLinkTestId('title', message, index)}
        className="min-h-10 flex-[1_1_8rem] rounded-xl"
      />
      <Input
        type="url"
        inputMode="url"
        value={button.url}
        onChange={(event) => onChange({ ...button, url: event.target.value })}
        placeholder={t(KEYS.linkUrlPlaceholder)}
        aria-label={t(KEYS.linkUrl)}
        data-testid={editorLinkTestId('url', message, index)}
        className="min-h-10 flex-[2_1_12rem] rounded-xl"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t(KEYS.removeLink)}
        data-testid={editorLinkTestId('remove', message, index)}
        onClick={onRemove}
      >
        <X aria-hidden />
      </Button>
    </div>
  );
}

/** The ready-made texts (the prototype's DM templates), in order. */
const SNIPPETS = [
  'freebie',
  'guide',
  'discount',
  'waitlist',
  'welcome',
  'pricing',
  'booking',
  'newsletter',
  'course',
  'portfolio',
  'restock',
  'giveaway',
  'getEmail',
  'thankYou',
  'support',
  'event',
] as const;

/** How many ready-made texts show before "{N} more". */
const SNIPPETS_SHOWN = 4;

/** A ready-made text chip (pill-shaped: each one carries `data-slot="pill"`). */
const SNIPPET_CHIP = cn(
  'border-border hover:bg-muted min-h-8 border-[1.5px] px-3 text-[0.8125rem] font-semibold',
  'rounded-full',
);

/** The ready-made text chips: four, then "{N} more" for the rest. */
function SnippetChips({ onPick }: { onPick: (text: string) => void }) {
  const { t } = useTranslation(BROADCASTS_NS);
  const [all, setAll] = useState(false);
  const shown = all ? SNIPPETS : SNIPPETS.slice(0, SNIPPETS_SHOWN);
  return (
    <fieldset
      aria-label={t(KEYS.snippetsLabel)}
      className="m-0 flex min-w-0 flex-wrap gap-1.5 border-0 p-0"
    >
      {shown.map((key) => (
        <button
          key={key}
          type="button"
          data-slot="pill"
          className={cn(SNIPPET_CHIP, 'bg-card')}
          onClick={() => onPick(t(KEYS.snippets[key].text))}
        >
          {t(KEYS.snippets[key].label)}
        </button>
      ))}
      <button
        type="button"
        data-slot="pill"
        aria-expanded={all}
        className={cn(SNIPPET_CHIP, 'bg-muted')}
        onClick={() => setAll((open) => !open)}
      >
        {all ? t(KEYS.fewer) : t(KEYS.more, { count: SNIPPETS.length - SNIPPETS_SHOWN })}
      </button>
    </fieldset>
  );
}

/**
 * The message card's tools (broadcast-editor.md › Icons › Message tools):
 * a picture, a link button, the ready-made texts and AI writing.
 */
function MessageTools({
  message,
  index,
  aiContext,
  snippetsOpen,
  onSnippets,
  onChange,
  className,
}: {
  message: EditorMessage;
  index: number;
  aiContext: MessageAiContext;
  snippetsOpen: boolean;
  onSnippets: () => void;
  onChange: (next: EditorMessage) => void;
  className?: string;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const picker = useRef<HTMLInputElement>(null);
  const { formatNumber } = useLocaleFormat();
  const [writing, setWriting] = useState(false);
  const ai = useAiWriter();
  const { accountId, broadcastName } = aiContext;
  const tool = 'size-8 rounded-lg';
  const writeWithAi = async (channelAccountId: string) => {
    setWriting(true);
    try {
      const text = await ai.write(() =>
        writeBroadcastMessage({
          channelAccountId,
          broadcastName,
          currentText: message.text,
        }),
      );
      if (text === null) return;
      onChange({ ...message, text });
      notify.success(t(KEYS.aiDone));
    } catch (error) {
      notifyError(error);
    } finally {
      setWriting(false);
    }
  };
  return (
    <fieldset
      aria-label={t(KEYS.tools.label)}
      className={cn('m-0 flex min-w-0 items-center gap-1 border-0 p-0', className)}
    >
      <input
        ref={picker}
        type="file"
        accept={MESSAGE_IMAGE_CONTENT_TYPES.join(',')}
        className="hidden"
        tabIndex={-1}
        aria-hidden
        data-testid={editorMessageTestId('image-input', index)}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (!file) return;
          const problem = pictureProblem(file);
          if (problem) {
            notify.error(
              problem.reason === 'type'
                ? t(KEYS.tools.imageType)
                : t(KEYS.tools.imageSize, {
                    size: formatNumber(problem.maxBytes / (1024 * 1024)),
                  }),
            );
            return;
          }
          // Uploaded when the broadcast is saved; the object URL is the card's preview.
          onChange({
            ...message,
            image: {
              url: URL.createObjectURL(file),
              name: file.name,
              file,
              uploadId: null,
            },
          });
        }}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        title={t(KEYS.tools.image)}
        aria-label={t(KEYS.tools.image)}
        data-testid={editorMessageTestId('image', index)}
        className={tool}
        onClick={() => picker.current?.click()}
      >
        <ImageIcon aria-hidden />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        title={t(KEYS.tools.link)}
        aria-label={t(KEYS.tools.link)}
        aria-disabled={message.buttons.length >= LINKS_MAX || undefined}
        data-testid={editorMessageTestId('add-link', index)}
        className={tool}
        onClick={() => {
          if (message.buttons.length >= LINKS_MAX) return;
          onChange({ ...message, buttons: [...message.buttons, { title: '', url: '' }] });
        }}
      >
        <LinkIcon aria-hidden />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        title={t(KEYS.tools.snippets)}
        aria-label={t(KEYS.tools.snippets)}
        aria-pressed={snippetsOpen}
        data-testid={editorMessageTestId('snippets', index)}
        className={cn(
          tool,
          snippetsOpen && 'bg-tone-lavender text-tone-lavender-foreground',
        )}
        onClick={onSnippets}
      >
        <Menu aria-hidden />
      </Button>
      {accountId && ai.available ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          title={t(KEYS.tools.ai)}
          aria-label={writing ? t(KEYS.aiWriting) : t(KEYS.tools.ai)}
          isLoading={writing}
          data-testid={editorMessageTestId('ai', index)}
          className={cn(
            tool,
            'bg-tone-blush text-tone-blush-foreground border-tone-blush-border border',
          )}
          onClick={() => void writeWithAi(accountId)}
        >
          {writing ? null : <Sparkles aria-hidden />}
        </Button>
      ) : null}
    </fieldset>
  );
}

/** A message of another kind the broadcast holds: its saved picture, else its kind. */
function SavedOriginal({ original }: { original: BroadcastMessage }) {
  const uploadId = savedPictureUploadId(original);
  return uploadId ? (
    <SavedPicture uploadId={uploadId} className="w-40 rounded-xl" />
  ) : (
    <p className="text-caption text-muted-foreground">{original.kind}</p>
  );
}

/**
 * A card's text box and, under it, why it cannot be saved: "Too long — shorten it to save"
 * past magnozy-be's length, else the server's own line from the last refused save.
 */
function MessageText({
  message,
  index,
  serverError,
  onChange,
}: {
  message: EditorMessage;
  index: number;
  serverError: string | null;
  onChange: (next: EditorMessage) => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const errorId = useId();
  const error = isMessageTooLong(message) ? t(KEYS.tooLong) : serverError;
  return (
    <>
      <Textarea
        value={message.text}
        onChange={(event) => onChange({ ...message, text: event.target.value })}
        placeholder={t(KEYS.placeholder)}
        aria-label={t(KEYS.label, { number: index + 1 })}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        maxLength={MESSAGE_TEXT_MAX_BYTES}
        rows={4}
        data-testid={editorMessageTestId('text', index)}
        // A flat writing area inside the card; the card shows the focus.
        className="min-h-24 resize-y rounded-xl border-0 bg-transparent px-1 shadow-none"
      />
      {error ? (
        <p
          id={errorId}
          data-testid={editorMessageTestId('error', index)}
          className="text-destructive px-1 text-xs font-medium"
        >
          {error}
        </p>
      ) : null}
    </>
  );
}

/**
 * One text message (broadcast-editor.md › Step 2): its wait after the one
 * before (messages 2–3), the text (1,000 UTF-8 bytes, 640 characters with link buttons —
 * "Too long — shorten it to save" past them, and magnozy-be's own line when it refused the
 * save), its link
 * buttons (https only) and remove. A message of another kind the broadcast
 * already holds shows read-only and is kept as it is.
 */
export function MessageCard({
  message,
  index,
  aiContext,
  canRemove,
  serverError = null,
  onChange,
  onRemove,
}: {
  message: EditorMessage;
  index: number;
  aiContext: MessageAiContext;
  canRemove: boolean;
  /** magnozy-be's refusal of this message on the last save, until the card changes. */
  serverError?: string | null;
  onChange: (next: EditorMessage) => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const number = index + 1;
  // The ready-made texts open on an empty message (broadcast-editor.md › Step 2).
  const [snippetsOpen, setSnippetsOpen] = useState(() => message.text.trim() === '');
  const buttonKeys = useRowKeys(message.buttons.length);
  const setButton = (at: number, next: LinkButton) =>
    onChange({
      ...message,
      buttons: message.buttons.map((button, place) => (place === at ? next : button)),
    });

  return (
    <div
      data-slot="message-card"
      className="border-border bg-card focus-within:border-brand flex flex-col gap-3 rounded-2xl border p-3 transition-colors"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          aria-hidden
          data-slot="pill"
          className="bg-foreground text-background inline-flex size-5 items-center justify-center rounded-full text-[0.6875rem] font-bold"
        >
          {number}
        </span>
        <span className="text-muted-foreground font-mono text-xs font-semibold uppercase">
          <span className="sr-only">{t(KEYS.label, { number })} · </span>
          {message.image ? `${t(KEYS.picture)} + ` : ''}
          {t(KEYS.text)}
        </span>
        {index > 0 ? (
          <OptionSelect
            aria-label={t(KEYS.wait)}
            value={String(message.waitMinutes)}
            options={MESSAGE_WAITS.map((wait) => ({
              value: String(wait.minutes),
              label: t(KEYS.waits[wait.key]),
            }))}
            onChange={(minutes) => onChange({ ...message, waitMinutes: Number(minutes) })}
            testId={editorMessageTestId('wait', index)}
            className="ms-auto h-9 w-fit"
          />
        ) : null}
        {canRemove ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t(KEYS.remove, { number })}
            data-testid={editorMessageTestId('remove', index)}
            className={index > 0 ? '' : 'ms-auto'}
            onClick={onRemove}
          >
            <Trash aria-hidden />
          </Button>
        ) : null}
        {message.original ? null : (
          <MessageTools
            message={message}
            index={index}
            aiContext={aiContext}
            snippetsOpen={snippetsOpen}
            onSnippets={() => setSnippetsOpen((open) => !open)}
            onChange={onChange}
            className={index > 0 || canRemove ? '' : 'ms-auto'}
          />
        )}
      </div>
      {message.original ? (
        <SavedOriginal original={message.original} />
      ) : (
        <>
          {message.image ? (
            <div className="relative w-fit">
              <CardPicture
                image={message.image}
                // A reopened card's picture has no file name: it says "Picture".
                alt={message.image.name || t(KEYS.picture)}
                className="w-40 rounded-xl"
              />
              <Button
                type="button"
                variant="secondary"
                size="icon-sm"
                aria-label={t(KEYS.tools.removeImage)}
                className="absolute end-1 top-1"
                onClick={() => onChange({ ...message, image: null })}
              >
                <X aria-hidden />
              </Button>
            </div>
          ) : null}
          <MessageText
            message={message}
            index={index}
            serverError={serverError}
            onChange={onChange}
          />
          {message.buttons.map((button, at) => (
            <LinkRow
              key={buttonKeys.keys[at]}
              button={button}
              message={index}
              index={at}
              onChange={(next) => setButton(at, next)}
              onRemove={() => {
                buttonKeys.removeAt(at);
                onChange({
                  ...message,
                  buttons: message.buttons.filter((_, place) => place !== at),
                });
              }}
            />
          ))}
          {snippetsOpen ? (
            <SnippetChips onPick={(text) => onChange({ ...message, text })} />
          ) : null}
        </>
      )}
    </div>
  );
}
