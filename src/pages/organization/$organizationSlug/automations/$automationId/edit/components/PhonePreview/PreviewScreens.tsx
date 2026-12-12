import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Heart, ImageIcon, MessageCircle, Send } from '@/shared/icons/index.ts';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import type { Bubble } from './preview-bubbles.ts';

/** The avatar disc of an account in the phone (its first letter). */
function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      data-slot="pill"
      className={cn(
        'bg-tone-lavender text-tone-lavender-foreground flex size-7 shrink-0 items-center justify-center rounded-full text-[0.6875rem] font-bold uppercase',
        className,
      )}
    >
      {name.slice(0, 1)}
    </span>
  );
}

/**
 * Props for the preview's post screen: the post, the commenter's comment and the public
 * reply.
 */
export interface PostScreenProps {
  handle: string;
  postLabel: string;
  comment: string | null;
  reply: string | null;
}

/** The source screen of comment triggers: the post, their comment and your public reply. */
export function PostScreen({ handle, postLabel, comment, reply }: PostScreenProps) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <div className="flex flex-col gap-2 text-[0.8125rem]">
      <div className="flex items-center gap-2 font-semibold">
        <Avatar name={handle} />
        {handle}
      </div>
      <div
        data-slot="preview-media"
        className="bg-tone-sky text-tone-sky-foreground flex aspect-square flex-col items-center justify-center gap-2 rounded-lg"
      >
        <ImageIcon aria-hidden className="size-8" />
        <span className="font-semibold">{postLabel}</span>
      </div>
      <div className="flex gap-3" aria-hidden>
        <Heart className="size-5" />
        <MessageCircle className="size-5" />
        <Send className="size-5" />
      </div>
      <p className="font-semibold">{t(KEYS.preview.likes)}</p>
      <p className="text-muted-foreground">{t(KEYS.preview.viewComments)}</p>
      {comment ? (
        <p data-testid="builder-preview-comment">
          <b>{t(KEYS.preview.commenter)}</b> {comment}
        </p>
      ) : null}
      {comment && reply ? (
        <p className="ps-4" data-testid="builder-preview-public-reply">
          <b>{handle}</b> {reply}
        </p>
      ) : null}
      <p className="text-muted-foreground border-t pt-2">{t(KEYS.preview.addComment)}</p>
    </div>
  );
}

/** The source screen of story triggers: the story and their reply to it. */
export function StoryScreen({ handle, words }: { handle: string; words: string | null }) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <div
      data-slot="preview-story"
      className="bg-tone-blush text-tone-blush-foreground flex aspect-9/14 flex-col justify-between rounded-lg p-3 text-[0.8125rem]"
    >
      <div className="flex items-center gap-2 font-semibold">
        <Avatar name={handle} />
        {handle}
      </div>
      {words ? (
        <p
          data-slot="pill"
          className="bg-background text-foreground self-end rounded-full px-3 py-1.5"
        >
          <span className="text-muted-foreground block text-[0.6875rem]">
            {t(KEYS.preview.storyReply)}
          </span>
          {words}
        </p>
      ) : null}
    </div>
  );
}

/** The inbox: one row — their message (DM triggers) or "{handle} sent you a message". */
export function InboxScreen({ name, line }: { name: string; line: string }) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <div
      className="flex items-center gap-3 rounded-lg border p-3 text-[0.8125rem]"
      data-testid="builder-preview-inbox-row"
    >
      <Avatar name={name} className="size-10" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{name}</p>
        <p className="text-muted-foreground truncate">{line}</p>
      </div>
      <span className="text-muted-foreground text-[0.6875rem]">
        {t(KEYS.preview.inboxNow)}
      </span>
    </div>
  );
}

/**
 * Props for the preview's DM thread screen: the bubbles to show and the typing and done
 * states.
 */
export interface DmScreenProps {
  bubbles: readonly Bubble[];
  typing: boolean;
  done: boolean;
}

/** The DM thread the automation sends. */
export function DmScreen({ bubbles, typing, done }: DmScreenProps) {
  const { t } = useTranslation(BUILDER_NS);
  if (bubbles.length === 0) {
    return (
      <p className="text-muted-foreground py-8 text-center text-[0.8125rem]">
        {t(KEYS.preview.empty)}
      </p>
    );
  }
  return (
    <ol className="flex flex-col gap-2 text-[0.8125rem]" aria-live="polite">
      {bubbles.map((bubble) => (
        <li
          key={bubble.id}
          className={cn(
            'flex max-w-[85%] flex-col gap-1',
            bubble.from === 'me' ? 'items-end self-end' : 'self-start',
          )}
        >
          <p
            data-slot="chat-bubble"
            className={cn(
              'rounded-2xl px-3 py-2 whitespace-pre-line',
              bubble.from === 'me' ? 'bg-primary text-primary-foreground' : 'bg-muted',
            )}
          >
            {bubble.text}
          </p>
          {bubble.buttons.map((button) => (
            <span
              key={button}
              data-slot="chat-button"
              className="bg-background w-full rounded-lg border px-3 py-1.5 text-center font-semibold"
            >
              {button}
            </span>
          ))}
        </li>
      ))}
      {typing ? (
        <li className="text-muted-foreground self-end text-[0.6875rem]">
          {t(KEYS.preview.typing)}
        </li>
      ) : null}
      {done ? (
        <li
          className="text-success self-center text-[0.75rem] font-semibold"
          data-testid="builder-preview-done"
        >
          {t(KEYS.preview.done)}
        </li>
      ) : null}
    </ol>
  );
}
