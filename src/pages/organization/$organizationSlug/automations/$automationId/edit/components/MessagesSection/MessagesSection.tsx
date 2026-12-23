import { useState } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Plus } from '@/shared/icons/index.ts';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import {
  BUILDER_LIMITS,
  type BuilderValues,
  type LinkButton,
  type TextMessage,
} from '../../edit.contracts.ts';
import { messageId } from '../../edit.mapping.ts';
import { LinkDialog } from '../LinkDialog/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';
import { MessageCard } from './MessageCard.tsx';
import { nextWait } from './messages.model.ts';

interface LinkTarget {
  message: number;
  /** `null` adds a new link. */
  link: number | null;
}

/** Props for "Send your messages": the hover hand-off and a link asked for from outside. */
export interface MessagesSectionProps {
  onHover?: SectionHover;
  /** The message (from 0) go-live asks a link for: its "Add link button" box opens (#16). */
  linkAsk?: number | null;
  /** The asked-for box closed, saved or not. */
  onLinkAskDone?: () => void;
}

/**
 * "Send your messages": up to 10 messages in order — text with link buttons (https only,
 * D36), a wait before each, move / remove. Messages the builder cannot edit yet (pictures,
 * cards…) are kept as they are and shown as a note.
 */
export function MessagesSection({
  onHover,
  linkAsk = null,
  onLinkAskDone,
}: MessagesSectionProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { control, getValues, setValue } = useFormContext<BuilderValues>();
  const { fields, append, remove, move, update } = useFieldArray({
    control,
    name: 'messages',
    keyName: 'key',
  });
  const [picked, setPicked] = useState<LinkTarget | null>(null);
  const asked: LinkTarget | null =
    linkAsk === null ? null : { message: linkAsk, link: null };
  const target = picked ?? asked;
  const closeLink = () => {
    setPicked(null);
    onLinkAskDone?.();
  };

  const targetMessage = target ? fields[target.message] : undefined;
  const editing =
    targetMessage?.kind === 'text' && target?.link !== null && target
      ? (targetMessage.links[target.link] ?? null)
      : null;

  /** Changes a part of a text message as it is now: `fields` never see what was typed (#16). */
  const change = (
    index: number,
    part: (message: TextMessage) => Partial<Pick<TextMessage, 'links' | 'waitMinutes'>>,
  ) => {
    const message = getValues(`messages.${index}`);
    if (message.kind === 'text') update(index, { ...message, ...part(message) });
  };

  const removeLink = (index: number, link: number) =>
    change(index, ({ links }) => ({ links: links.filter((_, at) => at !== link) }));

  const saveLink = (link: LinkButton) => {
    if (!target) return;
    change(target.message, ({ links }) => ({
      links:
        target.link === null
          ? [...links, link]
          : links.map((item, at) => (at === target.link ? link : item)),
    }));
    closeLink();
  };

  return (
    <SectionShell
      step="messages"
      title={t(KEYS.messages.title)}
      tag={t(KEYS.messages.always)}
      onHover={onHover}
    >
      {fields.map((field, index) =>
        field.kind === 'text' ? (
          <MessageCard
            key={field.key}
            index={index}
            message={field}
            count={fields.length}
            onMove={(to) => move(index, to)}
            onRemove={() => remove(index)}
            onCycleWait={() =>
              change(index, ({ waitMinutes }) => ({ waitMinutes: nextWait(waitMinutes) }))
            }
            onEditLink={(link) => setPicked({ message: index, link })}
            onText={(text) =>
              setValue(`messages.${index}.text`, text, { shouldDirty: true })
            }
            onRemoveLink={(link) => removeLink(index, link)}
          />
        ) : (
          <p
            key={field.key}
            data-slot="kept-message"
            className="text-muted-foreground bg-muted/40 rounded-xl border border-dashed p-3 text-[0.8125rem]"
          >
            {t(KEYS.messages.kept, { kind: field.label })}
          </p>
        ),
      )}
      {fields.length < BUILDER_LIMITS.messages ? (
        // The prototype's dashed full-width adder (`data-fw-addmsg`).
        <button
          type="button"
          className="text-muted-foreground hover:border-foreground hover:text-foreground flex min-h-10 w-full items-center gap-2 rounded-md border-[1.5px] border-dashed px-3 text-start text-[0.84375rem] font-semibold"
          data-testid="builder-message-add"
          onClick={() =>
            append({ kind: 'text', id: messageId(), text: '', links: [], waitMinutes: 0 })
          }
        >
          <Plus aria-hidden className="size-4" />
          {t(KEYS.messages.add, { n: fields.length + 1 })}
        </button>
      ) : null}
      {target ? (
        <LinkDialog
          key={`${target.message}-${target.link ?? 'new'}`}
          open
          initial={editing}
          onOpenChange={(open) => (open ? undefined : closeLink())}
          onSave={saveLink}
        />
      ) : null}
    </SectionShell>
  );
}
