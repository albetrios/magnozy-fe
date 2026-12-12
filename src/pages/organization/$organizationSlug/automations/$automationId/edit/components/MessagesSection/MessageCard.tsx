import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Textarea } from '@/shared/components/ui/textarea.tsx';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  LinkIcon,
  Plus,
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
}

const ICON_BUTTON =
  'text-muted-foreground hover:text-foreground hover:bg-muted flex size-7 items-center justify-center rounded-md disabled:opacity-40';

/** One text message: its text, link buttons, wait chip and the move / remove controls. */
export function MessageCard({
  index,
  message,
  count,
  onMove,
  onRemove,
  onCycleWait,
  onEditLink,
  onRemoveLink,
}: MessageCardProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { register } = useFormContext<BuilderValues>();
  const n = index + 1;
  const wait = t(KEYS.waitValue(shownWait(message.waitMinutes)));
  return (
    <div
      data-slot="message-card"
      data-testid={`builder-message-${index}`}
      className="bg-card flex flex-col gap-2 rounded-xl border p-3"
    >
      <div className="flex items-center gap-1">
        <span className="font-mono text-[0.6875rem] tracking-[.08em] uppercase">
          {t(KEYS.messages.label, { n })}
        </span>
        {index === 0 ? (
          <span className="text-muted-foreground text-[0.6875rem]">
            · {t(KEYS.messages.always)}
          </span>
        ) : null}
        <span className="flex-1" />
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
          disabled={count === 1}
          aria-label={t(KEYS.messages.remove)}
          onClick={onRemove}
          data-testid={`builder-message-remove-${index}`}
        >
          <Trash aria-hidden className="size-3.5" />
        </button>
      </div>
      <Textarea
        {...register(`messages.${index}.text`)}
        aria-label={t(KEYS.messages.label, { n })}
        placeholder={t(KEYS.messages.placeholder)}
        maxLength={BUILDER_LIMITS.messageText}
        data-testid={`builder-message-text-${index}`}
      />
      <div className="flex flex-wrap items-center gap-1.5">
        {message.links.map((link: LinkButton, at) => (
          <span
            key={`${link.title}-${link.url}`}
            data-slot="pill"
            className="bg-muted inline-flex items-center gap-1 rounded-full py-0.5 ps-2.5 pe-1 text-[0.78125rem] font-semibold"
          >
            <button
              type="button"
              className="inline-flex items-center gap-1"
              aria-label={t(KEYS.messages.editLink, { title: link.title })}
              onClick={() => onEditLink(at)}
            >
              <LinkIcon aria-hidden className="size-3" />
              {link.title}
            </button>
            <button
              type="button"
              data-slot="icon-button"
              className="flex size-5 items-center justify-center rounded-full"
              aria-label={t(KEYS.messages.removeLink, { title: link.title })}
              onClick={() => onRemoveLink(at)}
            >
              <X aria-hidden className="size-3" />
            </button>
          </span>
        ))}
        <button
          type="button"
          data-slot="pill"
          className="hover:bg-muted inline-flex items-center gap-1 rounded-full border border-dashed px-2.5 py-0.5 text-[0.78125rem] font-semibold"
          onClick={() => onEditLink(null)}
          data-testid={`builder-message-add-link-${index}`}
        >
          <Plus aria-hidden className="size-3" />
          {t(KEYS.messages.addLink)}
        </button>
        <span className="flex-1" />
        <button
          type="button"
          data-slot="pill"
          className="bg-muted inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.78125rem] font-semibold"
          aria-label={t(KEYS.messages.wait, { value: wait })}
          onClick={onCycleWait}
          data-testid={`builder-message-wait-${index}`}
        >
          <Clock aria-hidden className="size-3" />
          {wait}
        </button>
      </div>
    </div>
  );
}
