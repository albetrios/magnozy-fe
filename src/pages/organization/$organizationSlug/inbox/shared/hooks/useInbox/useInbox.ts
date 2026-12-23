import {
  type InfiniteData,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query';
import { useEffect, useMemo, useRef } from 'react';

import { ERRORS_KEYS } from '@/lib/i18n/errors.constants.ts';
import i18n from '@/lib/i18n/i18n.ts';
import { INBOX_CHANGES_POLL_MS } from '@/shared/api/conversation-counts-api.ts';
import type { ListPage } from '@/shared/api/fetch-list-page.ts';
import { isClientRefusal } from '@/shared/errors/HttpError.ts';
import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { usePauseCountsPoll } from '@/shared/hooks/useConversationCounts/index.ts';
import { useCursorList } from '@/shared/hooks/useCursorList/index.ts';
import { useMyMembershipId } from '@/shared/hooks/useMyMembership/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

import { INBOX_KEYS, INBOX_NS, INBOX_TOAST_IDS } from '../../../inbox.constants.ts';
import type { InboxFilter } from '../../../inbox.search.ts';
import { assignmentOf } from '../../conversation-format.ts';
import * as api from '../../inbox-api.ts';
import type { Conversation, Message } from '../../inbox-contracts.ts';
import { inboxQueryKeys } from '../../inbox-query-keys.ts';
import { replyFailureGroupOf, replyFailureLine } from '../../reply-failure.ts';
import { sendInTurn } from '../../reply-line.ts';

/** The handle a toast names: `@username`, else the full name. */
export function conversationHandle(conversation: Pick<Conversation, 'contact'>): string {
  const { username, full_name: fullName } = conversation.contact;
  if (username) return `@${username}`;
  return fullName ?? '';
}

/**
 * What the badge counts read from the rows a list shows — who, how many unread, who holds it,
 * its state and its last message — one line per conversation. A new or changed conversation
 * changes it; the same rows read again do not.
 */
function countsSignature(rows: readonly Conversation[]): string {
  return rows
    .map((row) =>
      [
        row.id,
        row.unread_count,
        row.taken_by ?? '',
        row.taken_by_member_id ?? '',
        row.state,
        row.last_message.at,
      ].join(' '),
    )
    .join('\n');
}

/**
 * The team inbox, one filter and search at a time (cursor pages, newest first). The badge
 * counts are read again when the list first shows and whenever it brings a new or changed
 * conversation (#62, D8), so the filter chips and the shell's Inbox badge count what the list
 * shows, a DM from just before the inbox opened included. A read already out is not restarted,
 * so lists that show together ask once.
 */
export function useConversations(filter: InboxFilter, q: string) {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  const list = useCursorList<Conversation>({
    queryKey: inboxQueryKeys.list(organizationId, filter, q),
    queryFn: (after) => api.listConversations(filter, q, after),
    enabled: organizationId !== null,
    // The list renders RetryError for exactly this failure.
    notifyOnError: false,
  });
  const signature = list.firstPage === undefined ? null : countsSignature(list.rows);
  useEffect(() => {
    if (signature === null) return;
    void queryClient.invalidateQueries(
      { queryKey: inboxQueryKeys.counts(organizationId) },
      { cancelRefetch: false },
    );
  }, [signature, organizationId, queryClient]);
  return list;
}

/** The changes poll's answer, as the cache keeps it between visits. */
type ConversationChanges = Awaited<ReturnType<typeof api.listConversationChanges>>;

/**
 * The first poll's `since`: older than any cursor magnozy-be takes, so it answers a full reload
 * with a cursor on its own clock, 30 s back. The browser's clock is never sent — one that runs
 * ahead would skip the DMs in between.
 */
const NO_CURSOR_YET = new Date(0).toISOString();

/**
 * Keeps the inbox current while it is open (KICKOFF §5). Opening it — or switching workspace
 * inside it — reads the lists, the chats and their messages again: what the last visit cached
 * counts as fresh for five minutes, and nothing polled while the inbox was closed (#62). The old
 * rows stay on screen meanwhile. Then it polls `GET …/conversations/changes`, from the cursor of
 * the last answer, and refreshes what moved: the lists, the counts, and each changed conversation
 * and its messages; a cursor older than 24 hours asks for a full reload. A list or chat whose refresh
 * failed is read again on the next poll. The counts' own poll pauses meanwhile: this one reads
 * them when they moved, and {@link useConversations} when the list first shows or its rows move
 * (#62, D8).
 */
export function useInboxChangesPolling() {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  usePauseCountsPoll();
  const changesKey = inboxQueryKeys.changes(organizationId);
  const { data: answer } = useAppQuery({
    queryKey: changesKey,
    queryFn: () =>
      api.listConversationChanges(
        queryClient.getQueryData<ConversationChanges>(changesKey)?.nextSince ??
          NO_CURSOR_YET,
      ),
    enabled: organizationId !== null,
    refetchInterval: INBOX_CHANGES_POLL_MS,
    refetchIntervalInBackground: false,
    // The counts are read when the tab is looked at again: the lists move with them.
    refetchOnWindowFocus: 'always',
    // Each answer is news, even one that names the same chats as the last.
    structuralSharing: false,
    // A missed poll is retried on the next tick; nothing to tell the user.
    notifyOnError: false,
  });
  const openedFor = useRef<string | null>(null);
  useEffect(() => {
    if (organizationId === null) return;
    const listsKey = inboxQueryKeys.lists(organizationId);
    const everyRead = [
      listsKey,
      inboxQueryKeys.conversations(organizationId),
      inboxQueryKeys.messageLogs(organizationId),
    ];
    const countsKey = inboxQueryKeys.counts(organizationId);
    if (openedFor.current !== organizationId) {
      // Just opened: an answer already here is the last visit's, and this covers it.
      openedFor.current = organizationId;
      for (const queryKey of everyRead) void queryClient.invalidateQueries({ queryKey });
      return;
    }
    if (!answer) return;
    if (answer.isFullReloadNeeded) {
      // The cursor stands 30 s back, so a read already out is recent enough: join it.
      for (const queryKey of [...everyRead, countsKey]) {
        void queryClient.invalidateQueries({ queryKey }, { cancelRefetch: false });
      }
      return;
    }
    if (answer.changedIds.length === 0) {
      for (const queryKey of everyRead) {
        void queryClient.refetchQueries(
          {
            queryKey,
            type: 'active',
            predicate: ({ state }) =>
              state.status === 'error' && state.data !== undefined,
          },
          { cancelRefetch: false },
        );
      }
      return;
    }
    const changedReads = answer.changedIds.flatMap((id) => [
      inboxQueryKeys.conversation(organizationId, id),
      inboxQueryKeys.messages(organizationId, id),
    ]);
    for (const queryKey of [listsKey, countsKey, ...changedReads]) {
      void queryClient.invalidateQueries({ queryKey });
    }
  }, [answer, organizationId, queryClient]);
}

/** One conversation (the pane's header and composer state). */
export function useConversation(id: string) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: inboxQueryKeys.conversation(organizationId, id),
    queryFn: () => api.getConversation(id),
    enabled: organizationId !== null && id !== '',
    // The pane renders its own not-found / retry state.
    notifyOnError: false,
  });
}

/** Keys every conversation write refreshes: the lists, the counts and every open conversation. */
function useConversationWriteKeys() {
  const organizationId = useOrganizationId();
  return [
    inboxQueryKeys.lists(organizationId),
    inboxQueryKeys.counts(organizationId),
    inboxQueryKeys.conversations(organizationId),
  ];
}

/**
 * Take a conversation (the automations wait while the caller holds it). "Take over" on a chat a
 * teammate holds assigns it to the caller (`PATCH`, route 159) — `take` refuses that one with a
 * 409 (#60); a free chat, or one the Instagram app holds, is taken. No confirm step. Which one
 * depends on who the caller is: while the membership id still loads nothing is sent (the
 * thread header and the swipe offer neither until it is known).
 */
export function useTakeConversation() {
  const myMembershipId = useMyMembershipId();
  return useAppMutation({
    mutationFn: async (conversation: Conversation) => {
      if (myMembershipId === undefined) throw new Error(ERRORS_KEYS.api.unexpected);
      return myMembershipId && assignmentOf(conversation, myMembershipId) === 'teammate'
        ? api.assignConversation(conversation.id, myMembershipId)
        : api.takeConversation(conversation.id);
    },
    invalidateKeys: useConversationWriteKeys(),
    successMessage: (_data, conversation) =>
      i18n.t(INBOX_KEYS.toast.take, {
        ns: INBOX_NS,
        handle: conversationHandle(conversation),
      }),
  });
}

/** Release one: nobody holds it, the automations resume. */
export function useReleaseConversation() {
  return useAppMutation({
    mutationFn: (conversation: Conversation) => api.releaseConversation(conversation.id),
    invalidateKeys: useConversationWriteKeys(),
    successMessage: (_data, conversation) =>
      i18n.t(INBOX_KEYS.toast.release, {
        ns: INBOX_NS,
        handle: conversationHandle(conversation),
      }),
  });
}

/** One mark-read: the chat, and the time of the last message it marks read. */
interface MarkReadVars {
  id: string;
  /** The chat's `last_message.at` when marked — only to tell one mark from the next. */
  at: string;
}

/**
 * Mark one read for the team — silent: on open, and the phone's swipe (inbox.md › Row click).
 * Each last message is its own write (#61): a mark for a newer message is sent even while the
 * one before is still in flight, never joined to it (useAppMutation joins equal variables).
 */
export function useMarkConversationRead() {
  return useAppMutation({
    mutationFn: (vars: MarkReadVars) => api.markConversationRead(vars.id),
    invalidateKeys: useConversationWriteKeys(),
    // Opening a chat is not an action the user asked to hear about.
    notifyOnError: false,
  });
}

/**
 * "Sent to @handle" — only for a message that went. One Meta refused still answers 200 (saved
 * `failed`): the log shows "Not sent" + Retry under it, so no toast confirms it (#63).
 */
function notifySentUnlessFailed(message: Message, conversation: Conversation) {
  if (message.send_status === 'failed') return;
  notify.success(
    i18n.t(INBOX_KEYS.toast.sent, {
      ns: INBOX_NS,
      handle: conversationHandle(conversation),
    }),
  );
}

/** One reply the composer sends: a text or a file, and the id of the bubble shown while it goes. */
export type SendReplyVars = {
  /** The temporary bubble's id (`pending_…`), unique per press of Send. */
  pendingId: string;
} & ({ text: string } | { file: File });

/** How the log draws a file on its way: a picture, a voice note, or any other file. */
function pendingAttachment(file: File): { type: string; url: null } {
  if (file.type.startsWith('image/')) return { type: 'image', url: null };
  // `video/mp4` is Meta's mp4 audio (see the composer's file types).
  const isVoice = file.type.startsWith('audio/') || file.type === 'video/mp4';
  return { type: isVoice ? 'audio' : 'file', url: null };
}

/** The bubble a reply shows the moment Send is pressed, before magnozy-be answers. */
function pendingReply(vars: SendReplyVars, pressedAt: number): Message {
  const attachments = 'file' in vars ? [pendingAttachment(vars.file)] : [];
  return {
    id: vars.pendingId,
    sender_type: 'team_member',
    kind: attachments[0]?.type ?? 'text',
    text: 'text' in vars ? vars.text : null,
    attachments,
    reply_to_message_id: null,
    reaction: null,
    automation: null,
    broadcast: null,
    sent_by: null,
    send_status: 'sending',
    failure_reason: null,
    is_edited: false,
    is_unsent: false,
    tap: null,
    sent_content: null,
    seen_at: null,
    sent_at: new Date(pressedAt).toISOString(),
  };
}

/** A saved reply in the cache, with the bubble it takes the place of. */
type LoggedMessage = Message & { pendingId?: string };

/** `rows` (newest first) with `message` once, at its own time. */
function withMessage(
  rows: readonly LoggedMessage[],
  message: LoggedMessage,
): LoggedMessage[] {
  const others = rows.filter((row) => row.id !== message.id);
  const at = others.findIndex(
    (row) => Date.parse(row.sent_at) <= Date.parse(message.sent_at),
  );
  const place = at === -1 ? others.length : at;
  return [...others.slice(0, place), message, ...others.slice(place)];
}

/**
 * Whether `row` is magnozy-be's own copy of a reply still waiting for its answer: the member's own,
 * with the same content, and still being sent or saved since Send was pressed. A teammate's
 * reply is never one; while the member's own id is not read yet, only a row being sent can be.
 */
function isServerCopy({
  row,
  reply,
  myMembershipId,
}: {
  row: LoggedMessage;
  reply: Message;
  myMembershipId: string | null | undefined;
}): boolean {
  if (row.sender_type !== 'team_member') return false;
  if (row.kind !== reply.kind || row.text !== reply.text) return false;
  if (myMembershipId && row.sent_by && row.sent_by.member_id !== myMembershipId) {
    return false;
  }
  if (row.send_status === 'sending') return true;
  return (
    Boolean(myMembershipId && row.sent_by) &&
    Date.parse(row.sent_at) >= Date.parse(reply.sent_at)
  );
}

/**
 * The log's rows with this tab's replies still on their way in front, the last one sent first —
 * whatever a poll brings meanwhile. A reply is shown once: its bubble goes when the saved
 * message is in, and until then the server's own copy of it is left out — never a reply this
 * tab already has the answer of (`answeredIds`), which a read again brings without its bubble's id.
 */
function withPendingReplies(
  rows: LoggedMessage[],
  pending: readonly Message[],
  answeredIds: readonly (string | undefined)[],
  myMembershipId: string | null | undefined,
): LoggedMessage[] {
  if (pending.length === 0) return rows;
  const saved = new Set(rows.map((row) => row.pendingId));
  const waiting = pending.filter((reply) => !saved.has(reply.id));
  const isCopy = (row: LoggedMessage) =>
    row.pendingId === undefined &&
    !answeredIds.includes(row.id) &&
    waiting.some((reply) => isServerCopy({ row, reply, myMembershipId }));
  return [...[...waiting].reverse(), ...rows.filter((row) => !isCopy(row))];
}

/** A conversation's messages, newest first, older pages on demand; its replies on their way too. */
export function useMessages(id: string) {
  const organizationId = useOrganizationId();
  const myMembershipId = useMyMembershipId();
  const list = useCursorList<LoggedMessage>({
    queryKey: inboxQueryKeys.messages(organizationId, id),
    queryFn: (after) => api.listMessages(id, after),
    enabled: organizationId !== null && id !== '',
    notifyOnError: false,
  });
  const pending = useMutationState({
    filters: {
      mutationKey: inboxQueryKeys.replies(organizationId, id),
      status: 'pending',
    },
    select: ({ state }) =>
      pendingReply(state.variables as SendReplyVars, state.submittedAt),
  });
  const answeredIds = useMutationState({
    filters: {
      mutationKey: inboxQueryKeys.replies(organizationId, id),
      status: 'success',
    },
    select: ({ state }) => (state.data as Message | undefined)?.id,
  });
  const { rows } = list;
  return {
    ...list,
    rows: useMemo(
      () => withPendingReplies(rows, pending, answeredIds, myMembershipId),
      [rows, pending, answeredIds, myMembershipId],
    ),
  };
}

/**
 * The waits before the chat is read again for a picture that would not load: a dropped connection
 * gets three tries, a file that is truly gone no endless ones.
 */
const FRESH_LINK_WAITS_MILLISECONDS = [1_000, 10_000, 60_000] as const;

/** With no failure for this long the tries start over: links signed since may have expired. */
const FRESH_LINK_TRIES_RESET_MILLISECONDS = 5 * 60 * 1000;

/**
 * Asks for fresh links when a picture of the chat would not load (fix-inbox-truth-and-handover
 * #3): its signed link expired while the chat was quiet, or the connection dropped. Several
 * failures at once are one read; offline, the read waits for the connection.
 */
export function useFreshMediaLinks(conversationId: string) {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  const tries = useRef({ count: 0, lastFailureAt: 0 });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    tries.current = { count: 0, lastFailureAt: 0 };
    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = null;
    };
  }, [organizationId, conversationId]);
  return () => {
    const now = Date.now();
    const current = tries.current;
    if (now - current.lastFailureAt > FRESH_LINK_TRIES_RESET_MILLISECONDS) {
      current.count = 0;
    }
    current.lastFailureAt = now;
    const wait = FRESH_LINK_WAITS_MILLISECONDS[current.count];
    if (timer.current !== null || wait === undefined) return;
    current.count += 1;
    timer.current = setTimeout(() => {
      timer.current = null;
      void queryClient.invalidateQueries(
        { queryKey: inboxQueryKeys.messages(organizationId, conversationId) },
        { cancelRefetch: false },
      );
    }, wait);
  };
}

/**
 * Send a team reply or a file, at its turn in the chat's line (`sendInTurn`, Round 3 bug 12).
 * The bubble shows at once ("Sending…", {@link useMessages}); magnozy-be's answer takes its
 * place at its own time (sent, or failed with Retry), and a refused request takes it away again —
 * no refetch of the whole message log for a text; a file's reads it again for its picture.
 */
export function useSendReply(conversation: Conversation) {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  const messagesKey = inboxQueryKeys.messages(organizationId, conversation.id);
  /** Puts the saved reply on the first, newest page of the cached messages. */
  const logSaved = async (saved: LoggedMessage) => {
    // A read still in flight may answer without the reply: drop it, and read again after.
    const isReading = queryClient.isFetching({ queryKey: messagesKey }) > 0;
    await queryClient.cancelQueries({ queryKey: messagesKey });
    queryClient.setQueryData<InfiniteData<ListPage<LoggedMessage>, string | undefined>>(
      messagesKey,
      (old) => {
        const [newest, ...older] = old?.pages ?? [];
        if (!old || !newest) return old;
        const page = { ...newest, rows: withMessage(newest.rows, saved) };
        return { ...old, pages: [page, ...older] };
      },
    );
    // A file's answer carries no link to it (magnozy-be keeps signed links out of replayed
    // answers): read the log again, so the picture takes the grey tile's place at once.
    if (isReading || saved.attachments.length > 0) {
      void queryClient.invalidateQueries({ queryKey: messagesKey });
    }
  };
  return useAppMutation({
    mutationKey: inboxQueryKeys.replies(organizationId, conversation.id),
    mutationFn: (vars: SendReplyVars, { idempotencyKey }) =>
      sendInTurn({
        conversationId: conversation.id,
        organizationId,
        send: async () => {
          const message =
            'file' in vars
              ? await api.sendAttachment({
                  conversationId: conversation.id,
                  organizationId: organizationId ?? '',
                  file: vars.file,
                  idempotencyKey,
                })
              : await api.sendReply(conversation.id, vars.text, idempotencyKey);
          await logSaved({ ...message, pendingId: vars.pendingId });
          return message;
        },
      }),
    // The lists and counts move with a reply; the message log was patched above.
    invalidateKeys: useConversationWriteKeys(),
    onSuccess: (message) => notifySentUnlessFailed(message, conversation),
  });
}

/** One retry: the failed reply, and whether the member confirmed sending it again (#2). */
export interface RetryReplyVars {
  messageId: string;
  /** "Send again" on a reply that may already have arrived: posts `confirm_resend: true`. */
  confirmResend: boolean;
}

/**
 * Every retry that failed again is said out loud — it still answers 200 (saved `failed`), and
 * the resend confirm closes on it. "Still not sent: <why>" for a refusal (#7); for one Meta
 * again did not confirm (magnozy-be answers a confirmed resend that reached nothing with the
 * first try's `no_answer`), "Still not confirmed" with a wait-before-sending line — never "not
 * sent", which would invite a third send of a reply that may have arrived (D32). A retry that
 * went stays silent. One toast id each: a second answer replaces the first.
 */
function notifyStillNotSent({ message, handle }: { message: Message; handle: string }) {
  if (message.send_status !== 'failed') return;
  const group = replyFailureGroupOf(message.failure_reason) ?? 'other';
  const t = i18n.getFixedT(null, INBOX_NS);
  if (group === 'maybe') {
    notify.error(t(INBOX_KEYS.toast.stillNotConfirmed), {
      id: INBOX_TOAST_IDS.stillNotConfirmed,
    });
    return;
  }
  const reason = replyFailureLine({ group, name: handle, t });
  notify.error(t(INBOX_KEYS.toast.stillNotSent, { reason }), {
    id: INBOX_TOAST_IDS.stillNotSent,
  });
}

/**
 * Send a failed reply again, on the same message, at its turn in the chat's line (Round 3 bug 12); `handle` names her in "Still not sent". Errors
 * are the caller's: a plain retry on a reply that may already have arrived is refused
 * `409 instagram_message_maybe_delivered`, which opens the resend confirm, not a toast
 * (`isMaybeDeliveredRefusal`). A refusal (a 4xx) means the reply is no longer what the log shows
 * — a late echo settled it `sent`, a teammate is sending it again — so the log is read again,
 * as after a retry that went; a dropped connection or a 5xx changes nothing there. `retryingIds`
 * are the replies on their way again, also after the member left the chat and came back.
 */
export function useRetryReply({
  conversationId,
  handle,
}: {
  conversationId: string;
  handle: string;
}) {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  const messagesKey = inboxQueryKeys.messages(organizationId, conversationId);
  const mutationKey = inboxQueryKeys.retries(organizationId, conversationId);
  const retry = useAppMutation({
    mutationKey,
    mutationFn: async (vars: RetryReplyVars, action) => {
      try {
        return await sendInTurn({
          conversationId,
          organizationId,
          send: () =>
            api.retryReply(conversationId, vars.messageId, {
              confirmResend: vars.confirmResend,
              idempotencyKey: action.idempotencyKey,
            }),
        });
      } catch (error) {
        if (isClientRefusal(error)) {
          void queryClient.invalidateQueries({ queryKey: messagesKey });
        }
        throw error;
      }
    },
    invalidateKeys: [messagesKey],
    notifyOnError: false,
    onSuccess: (message) => notifyStillNotSent({ message, handle }),
  });
  const retryingIds = useMutationState({
    filters: { mutationKey, status: 'pending' },
    select: ({ state }) => (state.variables as RetryReplyVars).messageId,
  });
  return { retry, retryingIds };
}

/** Heart one of her messages, or take the heart back (nothing is stored server-side). */
export function useReactToMessage(conversationId: string) {
  return useAppMutation({
    mutationFn: ({ messageId, loved }: { messageId: string; loved: boolean }) =>
      api.reactToMessage(conversationId, messageId, loved),
  });
}

/** The contact behind a conversation (the thread's contact strip). */
export function useConversationContact(contactId: string) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: [...inboxQueryKeys.all(organizationId), 'contact', contactId],
    queryFn: () => api.getConversationContact(contactId),
    enabled: organizationId !== null && contactId !== '',
    // The strip simply stays empty; the thread itself still reads.
    notifyOnError: false,
  });
}

/** The account's tag colours, so a tag chip here reads as in the audience (D121). */
export function useTagColors(channelAccountId: string) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: [...inboxQueryKeys.all(organizationId), 'tag-colors', channelAccountId],
    queryFn: () => api.listTagColors(channelAccountId),
    enabled: organizationId !== null && channelAccountId !== '',
    staleTime: 60_000,
    // Without it every tag still reads in its name's swatch.
    notifyOnError: false,
  });
}

/** Mark one unread for the team again (`POST …/unread`); the lists and counts follow. */
export function useMarkConversationUnread() {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  return useAppMutation({
    mutationFn: (conversation: Conversation) =>
      api.markConversationUnread(conversation.id),
    invalidateKeys: [
      inboxQueryKeys.lists(organizationId),
      inboxQueryKeys.counts(organizationId),
    ],
    onSuccess: (updated) => {
      queryClient.setQueryData(
        inboxQueryKeys.conversation(organizationId, updated.id),
        updated,
      );
    },
    successMessage: (_data, conversation) =>
      i18n.t(INBOX_KEYS.toast.markedUnread, {
        ns: INBOX_NS,
        handle: conversationHandle(conversation),
      }),
  });
}
