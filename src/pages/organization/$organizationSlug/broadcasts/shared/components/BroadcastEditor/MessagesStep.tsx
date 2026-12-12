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
import { MessageCard } from './MessageCard.tsx';

const KEYS = BROADCASTS_KEYS.editor.messages;

/** The wait a newly added message starts with (5 minutes). */
const NEW_MESSAGE_WAIT_MINUTES = 5;

/**
 * Step 2 "Send your messages" (broadcast-editor.md): up to 3 text messages,
 * each after its wait. A fourth is refused with a toast.
 */
export function MessagesStep({
  messages,
  onChange,
  error,
}: {
  messages: readonly EditorMessage[];
  onChange: (next: EditorMessage[]) => void;
  error: string | null;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const full = messages.length >= BROADCAST_MESSAGES_MAX;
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
      icon={Send}
      title={t(KEYS.title)}
      badge={t(KEYS.badge)}
      description={t(KEYS.note)}
      error={error}
    >
      {messages.map((message, index) => (
        <MessageCard
          // biome-ignore lint/suspicious/noArrayIndexKey: messages have no id; order is their identity
          key={index}
          message={message}
          index={index}
          canRemove={messages.length > 1}
          onChange={(next) =>
            onChange(messages.map((current, place) => (place === index ? next : current)))
          }
          onRemove={() => onChange(messages.filter((_, place) => place !== index))}
        />
      ))}
      <Button
        type="button"
        variant="outline"
        data-testid={BROADCASTS_TEST_IDS.addMessage}
        aria-disabled={full}
        className="w-fit rounded-xl"
        onClick={add}
      >
        <Plus aria-hidden />
        {full ? t(KEYS.full) : t(KEYS.addText)}
      </Button>
    </EditorStep>
  );
}
