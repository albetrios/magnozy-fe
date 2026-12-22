import { type RefObject, useCallback, useLayoutEffect, useRef, useState } from 'react';

import type { Message } from '../../../shared/inbox-contracts.ts';
import { isPendingReplyId } from '../../../shared/inbox-contracts.ts';

/** Within this many pixels of the end the log still counts as at the bottom. */
const AT_BOTTOM_TOLERANCE_PIXELS = 48;

/** What the log held when the member scrolled up: anything newer that is missing here is new. */
interface LeftPlace {
  conversationId: string;
  ids: ReadonlySet<string>;
  /** The oldest message then: an older page read later is not a new message. */
  oldestAt: string;
}

/** Whether `element` shows its end. */
function isAtBottom(element: HTMLElement): boolean {
  return (
    element.scrollHeight - element.scrollTop - element.clientHeight <=
    AT_BOTTOM_TOLERANCE_PIXELS
  );
}

/** A line of the log in view, and how far below the pane's top it stands. */
interface LineInView {
  line: Element;
  offset: number;
}

/** The lines the member sees now, top one first. */
function linesInView(element: HTMLElement): LineInView[] {
  const { top } = element.getBoundingClientRect();
  const inView: LineInView[] = [];
  for (const line of element.querySelectorAll('li')) {
    const box = line.getBoundingClientRect();
    if (box.top - top >= element.clientHeight) break;
    if (box.bottom > top) inView.push({ line, offset: box.top - top });
  }
  return inView;
}

/** The messages that arrived since the member scrolled up; their own replies are not news. */
function countNew({
  messages,
  left,
  myMembershipId,
}: {
  messages: readonly Message[];
  left: LeftPlace;
  myMembershipId: string | null | undefined;
}): number {
  return messages.filter(
    (message) =>
      !left.ids.has(message.id) &&
      Date.parse(message.sent_at) > Date.parse(left.oldestAt) &&
      !isPendingReplyId(message.id) &&
      !(message.sent_by && message.sent_by.member_id === myMembershipId),
  ).length;
}

/**
 * Where the member reads in a chat's log (Round 3 bug 11). The log follows the newest message
 * while it is at the bottom — when the chat opens, after the member's own reply, and as pictures
 * load or the pane changes size. Once the member scrolls up, the line they read stays where it is,
 * whatever comes, goes or grows above it (an older page, the oldest message falling off a page read
 * again, a picture): a new message is counted instead (`newCount`). The log does this itself, with the
 * browser's own scroll anchoring off: Safari has none.
 *
 * @returns The refs of the scroller and of its content, the scroll handler, how many messages
 * arrived out of sight, and `toNewest`, which goes back to the bottom.
 */
export function useLogPlace({
  conversationId,
  messages,
  myMembershipId,
}: {
  conversationId: string;
  /** Oldest first, as the log shows them. */
  messages: readonly Message[];
  myMembershipId: string | null | undefined;
}): {
  scroller: RefObject<HTMLDivElement | null>;
  contentBox: RefObject<HTMLDivElement | null>;
  onScroll: () => void;
  newCount: number;
  toNewest: () => void;
} {
  const scroller = useRef<HTMLDivElement>(null);
  const contentBox = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState<LeftPlace | null>(null);
  const place = left?.conversationId === conversationId ? left : null;
  const isAway = place !== null;
  const oldest = messages[0];
  const newestId = messages.at(-1)?.id;
  // The last position seen, to tell a scroll up from content that grew, and the lines in view then.
  const seen = useRef({ top: 0, newestId: '', lines: [] as LineInView[] });
  // Another chat opens at its newest message, also one the member had scrolled up in before.
  if (left !== null && place === null) setLeft(null);

  const pin = useCallback(() => {
    const element = scroller.current;
    if (!element) return;
    element.scrollTop = element.scrollHeight;
    seen.current.top = element.scrollTop;
    seen.current.lines = [];
  }, []);

  /** Puts the first line still there of those last in view back where it stood. */
  const keepPlace = useCallback(() => {
    const element = scroller.current;
    if (!element) return;
    const kept = seen.current.lines.find(({ line }) => element.contains(line));
    if (kept) {
      const offset =
        kept.line.getBoundingClientRect().top - element.getBoundingClientRect().top;
      element.scrollTop += offset - kept.offset;
    }
    seen.current.top = element.scrollTop;
    seen.current.lines = linesInView(element);
  }, []);

  const toNewest = useCallback(() => {
    setLeft(null);
    pin();
  }, [pin]);

  const onScroll = () => {
    const element = scroller.current;
    if (!element) return;
    const scrolledUp = element.scrollTop < seen.current.top;
    seen.current.top = element.scrollTop;
    if (isAtBottom(element)) {
      setLeft(null);
      return;
    }
    seen.current.lines = linesInView(element);
    if (isAway || !scrolledUp || !oldest) return;
    setLeft({
      conversationId,
      ids: new Set(messages.map((message) => message.id)),
      oldestAt: oldest.sent_at,
    });
  };

  useLayoutEffect(() => {
    const element = scroller.current;
    if (!element || newestId === undefined) return;
    const repliedNow = newestId !== seen.current.newestId && isPendingReplyId(newestId);
    seen.current.newestId = newestId;
    if (!isAway || repliedNow) pin();
    else keepPlace();
  }, [isAway, keepPlace, messages, newestId, pin]);

  useLayoutEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (isAway) keepPlace();
      else pin();
    });
    if (scroller.current) observer.observe(scroller.current);
    if (contentBox.current) observer.observe(contentBox.current);
    return () => observer.disconnect();
  }, [isAway, keepPlace, pin]);

  return {
    scroller,
    contentBox,
    onScroll,
    newCount: place ? countNew({ messages, left: place, myMembershipId }) : 0,
    toNewest,
  };
}
