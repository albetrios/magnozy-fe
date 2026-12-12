import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { Textarea } from '@/shared/components/ui/textarea.tsx';
import { LinkIcon, Trash, X } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  editorLinkTestId,
  editorMessageTestId,
} from '../../../broadcasts.constants.ts';
import {
  type EditorMessage,
  LINKS_MAX,
  MESSAGE_MAX_CHARACTERS,
  MESSAGE_WAITS,
} from '../../broadcast-editor-model.ts';
import type { LinkButton } from '../../broadcasts-contracts.ts';

const KEYS = BROADCASTS_KEYS.editor.messages;

/** The native select's look (the design system has no select primitive). */
export const SELECT_CLASS =
  'border-input bg-background h-11 rounded-xl border px-3 text-sm';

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

/**
 * One text message (broadcast-editor.md › Step 2): its wait after the one
 * before (messages 2–3), the text (Instagram's 1,000 characters), its link
 * buttons (https only) and remove. A message of another kind the broadcast
 * already holds shows read-only and is kept as it is.
 */
export function MessageCard({
  message,
  index,
  canRemove,
  onChange,
  onRemove,
}: {
  message: EditorMessage;
  index: number;
  canRemove: boolean;
  onChange: (next: EditorMessage) => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const number = index + 1;
  const setButton = (at: number, next: LinkButton) =>
    onChange({
      ...message,
      buttons: message.buttons.map((button, place) => (place === at ? next : button)),
    });

  return (
    <div
      data-slot="message-card"
      className="border-border bg-card flex flex-col gap-3 rounded-2xl border p-3"
    >
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs font-semibold uppercase">
          {t(KEYS.label, { number })} · {t(KEYS.text)}
        </span>
        {index > 0 ? (
          <select
            aria-label={t(KEYS.wait)}
            value={message.waitMinutes}
            onChange={(event) =>
              onChange({ ...message, waitMinutes: Number(event.target.value) })
            }
            data-testid={editorMessageTestId('wait', index)}
            data-slot="select"
            className={`${SELECT_CLASS} ms-auto h-9`}
          >
            {MESSAGE_WAITS.map((wait) => (
              <option key={wait.minutes} value={wait.minutes}>
                {t(KEYS.waits[wait.key])}
              </option>
            ))}
          </select>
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
      </div>
      {message.original ? (
        <p className="text-caption text-muted-foreground">{message.original.kind}</p>
      ) : (
        <>
          <Textarea
            value={message.text}
            onChange={(event) => onChange({ ...message, text: event.target.value })}
            placeholder={t(KEYS.placeholder)}
            aria-label={t(KEYS.label, { number })}
            maxLength={MESSAGE_MAX_CHARACTERS}
            rows={4}
            data-testid={editorMessageTestId('text', index)}
            className="rounded-xl"
          />
          {message.buttons.map((button, at) => (
            <LinkRow
              // biome-ignore lint/suspicious/noArrayIndexKey: buttons have no id; order is their identity
              key={at}
              button={button}
              message={index}
              index={at}
              onChange={(next) => setButton(at, next)}
              onRemove={() =>
                onChange({
                  ...message,
                  buttons: message.buttons.filter((_, place) => place !== at),
                })
              }
            />
          ))}
          {message.buttons.length < LINKS_MAX ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-testid={editorMessageTestId('add-link', index)}
              className="w-fit rounded-xl"
              onClick={() =>
                onChange({
                  ...message,
                  buttons: [...message.buttons, { title: '', url: '' }],
                })
              }
            >
              <LinkIcon aria-hidden />
              {t(KEYS.addLink)}
            </Button>
          ) : null}
        </>
      )}
    </div>
  );
}
