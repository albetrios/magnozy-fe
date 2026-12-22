import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Textarea } from '@/shared/components/ui/textarea.tsx';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  ImageIcon,
  LinkIcon,
  Menu,
  Trash,
  X,
} from '@/shared/icons/index.ts';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import {
  BUILDER_LIMITS,
  type BuilderValues,
  type LinkButton,
  type TextMessage,
} from '../../edit.contracts.ts';
import { AiButton } from '../AiButton/index.ts';
import { shownWait } from './messages.model.ts';

/**
 * Props for one message card in the builder's messages section: the message, its position
 * and its move, remove, wait and link handlers.
 */
export interface MessageCardProps {
  index: number;
  message: TextMessage;
  count: number;
  onMove: (to: number) => void;
  onRemove: () => void;
  onCycleWait: () => void;
  onEditLink: (link: number | null) => void;
  onRemoveLink: (link: number) => void;
  /** The AI button's text replaces the message's. */
  onText: (text: string) => void;
}

const ICON_BUTTON =
  'text-foreground-soft hover:text-foreground hover:bg-muted flex size-8 flex-none items-center justify-center rounded-sm disabled:opacity-40';

/**
 * One text message (automation-builder.md row 10): the number, "TEXT", the wait chip and the
 * toolbar — picture (with the media library), link button, quick replies (kept as saved for
 * now), AI — then move / remove, the text and its link button rows.
 */
export function MessageCard({
  index,
  message,
  count,
  onMove,
  onRemove,
  onCycleWait,
  onEditLink,
  onRemoveLink,
  onText,
}: MessageCardProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { register } = useFormContext<BuilderValues>();
  const n = index + 1;
  const wait = t(KEYS.waitValue(shownWait(message.waitMinutes)));
  return (
    <div
      data-slot="message-card"
      data-testid={`builder-message-${index}`}
      className="bg-card flex flex-col gap-2 rounded-lg border p-3"
    >
      <div className="flex items-center gap-1.5 max-sm:gap-1">
        <span
          aria-hidden
          data-slot="pill"
          className="bg-foreground text-background flex size-5 items-center justify-center rounded-full text-[0.6875rem] font-bold"
        >
          {n}
        </span>
        <span className="text-muted-foreground font-mono text-[0.6875rem] tracking-[.08em] uppercase max-sm:hidden">
          {t(KEYS.messages.kind)}
        </span>
        <span className="sr-only">{t(KEYS.messages.label, { n })}</span>
        <button
          type="button"
          data-slot="pill"
          className="hover:bg-muted inline-flex h-8 flex-none items-center gap-1 rounded-full border px-2 text-[0.8125rem] font-semibold whitespace-nowrap"
          aria-label={t(KEYS.messages.wait, { value: wait })}
          onClick={onCycleWait}
          data-testid={`builder-message-wait-${index}`}
        >
          <Clock aria-hidden className="size-3" />
          {wait}
        </button>
        <span className="flex-1" />
        <button
          type="button"
          data-slot="icon-button"
          className={ICON_BUTTON}
          disabled
          aria-label={t(KEYS.messages.picture)}
          title={t(KEYS.messages.pictureNote)}
        >
          <ImageIcon aria-hidden className="size-3.5" />
        </button>
        <button
          type="button"
          data-slot="icon-button"
          className={ICON_BUTTON}
          aria-label={t(KEYS.messages.addLink)}
          title={t(KEYS.messages.addLink)}
          onClick={() => onEditLink(null)}
          data-testid={`builder-message-add-link-${index}`}
        >
          <LinkIcon aria-hidden className="size-3.5" />
        </button>
        <button
          type="button"
          data-slot="icon-button"
          className={ICON_BUTTON}
          disabled
          aria-label={t(KEYS.messages.quick)}
          title={t(KEYS.messages.quickNote)}
        >
          <Menu aria-hidden className="size-3.5" />
        </button>
        <AiButton
          target="message"
          onSuggest={([line]) => (line === undefined ? undefined : onText(line))}
        />
        {count > 1 ? (
          <span className="border-border ms-1 flex items-center border-s ps-1">
            <button
              type="button"
              data-slot="icon-button"
              className={ICON_BUTTON}
              disabled={index === 0}
              aria-label={t(KEYS.messages.up)}
              onClick={() => onMove(index - 1)}
            >
              <ArrowUp aria-hidden className="size-3.5" />
            </button>
            <button
              type="button"
              data-slot="icon-button"
              className={ICON_BUTTON}
              disabled={index === count - 1}
              aria-label={t(KEYS.messages.down)}
              onClick={() => onMove(index + 1)}
            >
              <ArrowDown aria-hidden className="size-3.5" />
            </button>
            <button
              type="button"
              data-slot="icon-button"
              className={ICON_BUTTON}
              aria-label={t(KEYS.messages.remove)}
              onClick={onRemove}
              data-testid={`builder-message-remove-${index}`}
            >
              <Trash aria-hidden className="size-3.5" />
            </button>
          </span>
        ) : null}
      </div>
      <Textarea
        {...register(`messages.${index}.text`)}
        aria-label={t(KEYS.messages.label, { n })}
        placeholder={t(KEYS.messages.placeholder)}
        maxLength={BUILDER_LIMITS.messageText}
        data-testid={`builder-message-text-${index}`}
        className="min-h-24 border-0 px-0 shadow-none"
      />
      {message.links.map((link: LinkButton, at) => (
        <div
          key={`${link.title}-${link.url}`}
          className="bg-muted/50 flex items-center gap-2 rounded-xl border p-1.5"
        >
          <span
            aria-hidden
            className="bg-tone-lavender text-tone-lavender-foreground flex size-7 flex-none items-center justify-center rounded-lg"
          >
            <LinkIcon className="size-3.5" />
          </span>
          <button
            type="button"
            data-slot="link-chip"
            className="bg-card hover:bg-muted flex min-w-0 flex-1 items-center gap-2 rounded-lg border px-2.5 py-1.5 text-start text-[0.8125rem]"
            aria-label={t(KEYS.messages.editLink, { title: link.title })}
            onClick={() => onEditLink(at)}
          >
            <span className="max-w-[60%] flex-none truncate font-semibold">
              {link.title}
            </span>
            <span className="text-muted-foreground truncate">{link.url}</span>
          </button>
          <button
            type="button"
            data-slot="icon-button"
            className={ICON_BUTTON}
            aria-label={t(KEYS.messages.removeLink, { title: link.title })}
            onClick={() => onRemoveLink(at)}
          >
            <X aria-hidden className="size-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
