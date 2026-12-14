import {
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

import { MOTION_MS, SWIPE_ROW_PX } from '@/lib/animations/motion-durations.ts';
import { cn } from '@/lib/utils.ts';

import {
  clampSwipe,
  settleSwipe,
  swipeTravelLtr,
  swipeTravelRtl,
} from './swipe-row-model.ts';

/** A horizontal move this far (px) before the vertical one makes it a swipe, not a scroll. */
const SWIPE_INTENT_PX = 8;

interface Drag {
  x: number;
  y: number;
  start: number;
  swiping: boolean;
}

/**
 * A list row that swipes towards the inline start to reveal its actions
 * (launch KICKOFF §3.5 — automations ≤ 999px, audience): it opens to 168px,
 * snaps open past 84px, settles over 220ms (instant under reduced motion),
 * and a long press (480ms) calls `onLongPress` (select mode). The actions
 * stay reachable without a swipe: they are real buttons in the row's tab
 * order, and keyboard users get them through the row's own menu — the swipe
 * is a touch shortcut, never the only way.
 *
 * ```tsx
 * <SwipeRow actions={<><Button>Pause</Button><Button>Delete</Button></>}>
 *   <AutomationCard … />
 * </SwipeRow>
 * ```
 */
export function SwipeRow({
  actions,
  children,
  onLongPress,
  disabled = false,
  className,
  ...props
}: Omit<ComponentProps<'div'>, 'children'> & {
  /** The buttons the swipe reveals at the inline end (168px wide). */
  actions: ReactNode;
  children: ReactNode;
  onLongPress?: () => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<Drag | null>(null);
  const press = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => clearTimeout(press.current), []);

  const rtl = () => rowRef.current?.closest('[dir]')?.getAttribute('dir') === 'rtl';

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      start: open ? SWIPE_ROW_PX.open : 0,
      swiping: false,
    };
    clearTimeout(press.current);
    if (onLongPress) {
      press.current = setTimeout(() => {
        drag.current = null;
        onLongPress();
      }, MOTION_MS.longPress);
    }
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.swiping) {
      if (Math.abs(dy) > SWIPE_INTENT_PX) {
        clearTimeout(press.current);
        drag.current = null;
        return;
      }
      if (Math.abs(dx) <= SWIPE_INTENT_PX) return;
      clearTimeout(press.current);
      current.swiping = true;
      setDragging(true);
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    const travel = rtl() ? swipeTravelRtl(dx) : swipeTravelLtr(dx);
    setOffset(clampSwipe(current.start + travel));
  };

  const finish = () => {
    clearTimeout(press.current);
    const current = drag.current;
    drag.current = null;
    if (!current?.swiping) return;
    const next = settleSwipe(offset, open);
    setDragging(false);
    setOpen(next);
    setOffset(next ? SWIPE_ROW_PX.open : 0);
  };

  return (
    <div
      ref={rowRef}
      data-slot="swipe-row"
      data-state={open ? 'open' : 'closed'}
      className={cn('relative overflow-hidden', className)}
      {...props}
    >
      <div
        data-slot="swipe-row-actions"
        className="absolute inset-y-0 end-0 flex w-42 items-stretch justify-end"
      >
        {actions}
      </div>
      <div
        data-slot="swipe-row-content"
        data-dragging={dragging || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerCancel={finish}
        className={cn(
          'bg-card relative touch-pan-y transition-transform duration-220 ease-(--ease-out-strong) data-dragging:transition-none',
          SWIPE_TRANSLATE[snapClass(offset)],
        )}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * The row's translate as a class (no inline style): whole 12px steps while
 * dragging, exact at rest. Logical: towards the inline start in either
 * direction (`rtl:` flips the sign).
 */
const SWIPE_TRANSLATE: Record<number, string> = {
  0: 'translate-x-0',
  12: '-translate-x-3 rtl:translate-x-3',
  24: '-translate-x-6 rtl:translate-x-6',
  36: '-translate-x-9 rtl:translate-x-9',
  48: '-translate-x-12 rtl:translate-x-12',
  60: '-translate-x-15 rtl:translate-x-15',
  72: '-translate-x-18 rtl:translate-x-18',
  84: '-translate-x-21 rtl:translate-x-21',
  96: '-translate-x-24 rtl:translate-x-24',
  108: '-translate-x-27 rtl:translate-x-27',
  120: '-translate-x-30 rtl:translate-x-30',
  132: '-translate-x-33 rtl:translate-x-33',
  144: '-translate-x-36 rtl:translate-x-36',
  156: '-translate-x-39 rtl:translate-x-39',
  168: '-translate-x-42 rtl:translate-x-42',
};

function snapClass(offset: number): number {
  return Math.min(SWIPE_ROW_PX.open, Math.round(offset / 12) * 12);
}
