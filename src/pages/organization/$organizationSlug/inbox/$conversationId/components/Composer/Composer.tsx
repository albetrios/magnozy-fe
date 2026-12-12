import { zodResolver } from '@hookform/resolvers/zod';
import type { KeyboardEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Textarea } from '@/shared/components/ui/textarea.tsx';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { resetFormInPlace } from '@/shared/hooks/useEditingRecord/index.ts';
import { useNow } from '@/shared/hooks/useNow/index.ts';
import { Clock, Eye, Lock, Send } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';
import { useMyOrganizationSummaries } from '@/shared/tenancy/my-organization-summaries.ts';

import {
  COMPOSER_MAX_HEIGHT_CLASS,
  INBOX_KEYS,
  INBOX_NS,
  INBOX_TEST_IDS,
} from '../../../inbox.constants.ts';
import { displayHandle } from '../../../shared/conversation-format.ts';
import { useSendReply } from '../../../shared/hooks/useInbox/index.ts';
import {
  type Conversation,
  REPLY_MAX_CHARACTERS,
  type ReplyForm,
  replyFormSchema,
} from '../../../shared/inbox-contracts.ts';

const MINUTE_MS = 60_000;

/** "3h 12m" until the window closes. */
function timeLeft(endsAt: string, now: Date): string {
  const minutes = Math.max(
    0,
    Math.floor((Date.parse(endsAt) - now.getTime()) / MINUTE_MS),
  );
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

/** The 24-hour line over the composer; its tooltip explains the rule. */
function ReplyWindowLine({
  closed,
  endsAt,
  now,
}: {
  closed: boolean;
  endsAt: string | null;
  now: Date;
}) {
  const { t } = useTranslation(INBOX_NS);
  // The app root mounts no TooltipProvider — each surface brings its own.
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className={cn(
              'text-caption mb-2 flex w-fit max-w-full cursor-help items-center gap-1.5 text-start font-semibold',
              closed ? 'text-muted-foreground' : 'text-success',
            )}
          >
            {closed ? (
              <Lock className="size-3.5" aria-hidden />
            ) : (
              <Clock className="size-3.5" aria-hidden />
            )}
            <span>
              {closed
                ? t(INBOX_KEYS.composer.windowClosed)
                : t(INBOX_KEYS.composer.windowOpen, {
                    time: endsAt ? timeLeft(endsAt, now) : '',
                  })}
            </span>
          </button>
        </TooltipTrigger>
        <TooltipContent className="max-w-72">
          {t(INBOX_KEYS.composer.windowTip)}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

/**
 * The composer (inbox.md › Footer): the 24-hour reply-window line, then the
 * reply and Send. Enter sends, Shift+Enter breaks the line; the field grows to
 * 140px (D37) and then scrolls. A closed window disables it (dimmed, grey);
 * a Viewer gets a read-only note instead.
 */
export function Composer({ conversation }: { conversation: Conversation }) {
  const { t } = useTranslation(INBOX_NS);
  const canWrite = useCan({ permission: 'contact:update' });
  const organizationId = useOrganizationId();
  const workspace =
    useMyOrganizationSummaries().data?.find((org) => org.id === organizationId)?.name ??
    '';
  const now = useNow();
  const send = useSendReply(conversation);
  const handle = displayHandle(conversation);
  const form = useForm<ReplyForm>({
    resolver: zodResolver(replyFormSchema),
    defaultValues: { text: '' },
  });
  const draft = useWatch({ control: form.control, name: 'text' });
  const endsAt = conversation.window.ends_at;
  const closed =
    !conversation.window.is_open ||
    (endsAt !== null && Date.parse(endsAt) <= now.getTime());

  if (!canWrite) {
    return (
      <div
        data-slot="composer"
        className="border-border bg-card text-muted-foreground flex flex-none items-center gap-2 border-t px-4 py-3 text-sm"
      >
        <Eye className="size-4 flex-none" aria-hidden />
        <span>{t(INBOX_KEYS.composer.viewer, { workspace })}</span>
      </div>
    );
  }

  const submit = form.handleSubmit(
    async ({ text }) => {
      if (closed) {
        notify.info(t(INBOX_KEYS.toast.closed));
        return;
      }
      await send.mutateAsync(text);
      resetFormInPlace(form, { text: '' });
    },
    () => {
      notify.info(t(INBOX_KEYS.toast.empty));
      form.setFocus('text');
    },
  );

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void submit();
    }
  };

  const empty = draft.trim() === '';
  const placeholder = t(
    closed ? INBOX_KEYS.composer.placeholderClosed : INBOX_KEYS.composer.placeholder,
    { handle },
  );
  return (
    <form
      data-slot="composer"
      onSubmit={(event) => void submit(event)}
      className="border-border bg-card flex-none border-t px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
    >
      <ReplyWindowLine closed={closed} endsAt={endsAt} now={now} />
      <div
        data-closed={closed || undefined}
        className="flex items-end gap-2 data-closed:opacity-50 data-closed:grayscale"
      >
        <Textarea
          {...form.register('text')}
          rows={2}
          maxLength={REPLY_MAX_CHARACTERS}
          disabled={closed}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label={placeholder}
          data-testid={INBOX_TEST_IDS.composer}
          className={cn(
            'min-h-11.5 flex-1 resize-y rounded-xl text-base',
            COMPOSER_MAX_HEIGHT_CLASS,
          )}
        />
        <Button
          type="submit"
          disabled={closed}
          aria-disabled={empty || undefined}
          isLoading={send.isPending}
          data-testid={INBOX_TEST_IDS.send}
          className={cn(
            'min-h-11.5 gap-1.5 rounded-xl',
            empty && 'bg-muted text-muted-foreground hover:bg-muted cursor-not-allowed',
          )}
        >
          {send.isPending ? null : <Send className="size-4" aria-hidden />}
          {t(INBOX_KEYS.composer.send)}
        </Button>
      </div>
    </form>
  );
}
