import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/components/ui/button.tsx';
import { Plus, Send } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from '../../../broadcasts.constants.ts';
import { blankMessage, type EditorMessage } from '../../broadcast-editor-model.ts';
import { BROADCAST_MESSAGES_MAX } from '../../broadcasts-contracts.ts';
import { EditorStep } from './EditorStep.tsx';
import { type MessageAiContext, MessageCard } from './MessageCard.tsx';
import { useRowKeys } from './use-row-keys.ts';

const KEYS = BROADCASTS_KEYS.editor.messages;

/**
 * The "Start with" starters (the prototype's three): two messages each, the
 * second after its wait. "Ask what they need" sends its one-tap answers as
 * text — broadcasts carry text messages only.
 */
const STARTERS = [
  { key: 'link', waitMinutes: 60 },
  { key: 'freebie', waitMinutes: 1440 },
  { key: 'ask', waitMinutes: 1 },
] as const;

type Starter = (typeof STARTERS)[number];

/** The wait a newly added message starts with (5 minutes). */
const NEW_MESSAGE_WAIT_MINUTES = 5;

/**
 * Step 2 "Send your messages" (broadcast-editor.md): up to 3 text messages,
 * each after its wait. A fourth is refused with a toast.
 */
export function MessagesStep({
  messages,
  aiContext,
  onChange,
  cardErrors = [],
  error,
}: {
  messages: readonly EditorMessage[];
  /** magnozy-be's refusal of each card's message, by place (`null` where none). */
  cardErrors?: readonly (string | null)[];
  /** What each message's AI tool writes for. */
  aiContext: MessageAiContext;
  onChange: (next: EditorMessage[]) => void;
  error: string | null;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const rowKeys = useRowKeys(messages.length);
  const full = messages.length >= BROADCAST_MESSAGES_MAX;
  const first = messages[0];
  const showStarters =
    messages.length === 1 && first !== undefined && !first.original && !first.text.trim();
  const fill = (starter: Starter) => {
    onChange([
      { ...blankMessage(), text: t(KEYS.starters[starter.key].first) },
      {
        ...blankMessage(starter.waitMinutes),
        text: t(KEYS.starters[starter.key].second),
      },
    ]);
    notify.success(t(KEYS.filled));
  };
  const add = () => {
    if (full) {
      notify.info(t(KEYS.fullToast));
      return;
    }
    onChange([...messages, blankMessage(NEW_MESSAGE_WAIT_MINUTES)]);
  };

  return (
    <EditorStep
      id="broadcast-messages"
      node="middle"
      icon={Send}
      title={t(KEYS.title)}
      badge={t(KEYS.badge)}
      error={error}
    >
      {showStarters ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-muted-foreground me-1 font-mono text-[0.6875rem] font-semibold tracking-wider uppercase">
            {t(KEYS.startWith)}
          </span>
          {STARTERS.map((starter) => (
            <button
              key={starter.key}
              type="button"
              data-slot="pill"
              title={t(KEYS.starters[starter.key].sub)}
              data-testid={`broadcast-starter-${starter.key}`}
              onClick={() => fill(starter)}
              className="border-border bg-card hover:bg-muted min-h-9 rounded-full border border-dashed px-3.5 text-[0.8125rem] font-semibold"
            >
              {t(KEYS.starters[starter.key].title)}
            </button>
          ))}
        </div>
      ) : null}
      {messages.map((message, index) => (
        <MessageCard
          key={rowKeys.keys[index]}
          message={message}
          index={index}
          aiContext={aiContext}
          canRemove={messages.length > 1}
          serverError={cardErrors[index] ?? null}
          onChange={(next) =>
            onChange(messages.map((current, place) => (place === index ? next : current)))
          }
          onRemove={() => {
            rowKeys.removeAt(index);
            onChange(messages.filter((_, place) => place !== index));
          }}
        />
      ))}
      <Button
        type="button"
        variant="outline"
        data-testid={BROADCASTS_TEST_IDS.addMessage}
        aria-disabled={full}
        className="text-muted-foreground w-full justify-start rounded-2xl border-dashed"
        onClick={add}
      >
        <Plus aria-hidden />
        {full ? t(KEYS.full) : t(KEYS.addNumbered, { number: messages.length + 1 })}
      </Button>
    </EditorStep>
  );
}
