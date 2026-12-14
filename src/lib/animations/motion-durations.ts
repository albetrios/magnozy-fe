/**
 * The launch's timings in milliseconds, for code that waits or animates from
 * script (KICKOFF §3.5, reading/A §8). CSS durations live on the `--animate-*`
 * tokens in `src/index.css`; the numbers here are their script-side twins plus
 * the timers no stylesheet owns (toast dwell, undo window, swipe, long-press).
 * Every motion has a reduced-motion variant — check `prefersReducedMotion()`
 * and use the `still` value (or skip the motion) when it is true.
 */
export const MOTION_MS = {
  /** Menus and popovers open (`fw-pop`). */
  menuPop: 160,
  /** Dialogs pop in. */
  dialogPop: 220,
  /** The legal dialog: overlay fade, then the panel pop. */
  legalFade: 180,
  legalPop: 200,
  /** The settings / builder bottom sheet slides up (`fw-slideup`). */
  sheet: 340,
  /** Phone sheets and modals. */
  phoneSheet: 280,
  /** The identity sheet's overlay fade on phones. */
  identitySheetFade: 200,
  /** The right drawer on desktop. */
  drawer: 260,
  /** A toast drops in (`fw-drop`). */
  toastIn: 280,
  /** A plain toast's dwell. */
  toast: 2200,
  /** A toast with Undo stays this long. */
  undoToast: 7000,
  /** Notice pills rise in (`fw-notein`) and stagger by `noticeStagger`. */
  notice: 320,
  noticeStagger: 70,
  /** Button press scale and icon-button hover. */
  press: 120,
  /** Header buttons' hover background. */
  hover: 150,
  /** Nav hover / identity tile peek. */
  nav: 180,
  /** The dock compacting on scroll. */
  dock: 200,
  /** Tooltip show delay. */
  tooltipDelay: 300,
  /** Workspace / account switch skeleton. */
  switchSkeleton: 550,
  /** A menu's first item takes focus this long after it opens. */
  menuFocus: 40,
  /** Swipe row settle and long-press threshold. */
  swipe: 220,
  longPress: 480,
  /** The confetti layer is removed after this; under reduced motion a still 🎉 shows for `confettiStill`. */
  confetti: 2000,
  confettiStill: 1400,
  /** Auth carousel: a scene's dwell, its cross-fade and the chat bubble pop. */
  carouselScene: 4000,
  carouselFade: 450,
  carouselBubble: 400,
  /** Auth column rise-in. */
  rise: 350,
  /** Skeleton shimmer period. */
  shimmer: 1400,
} as const satisfies Record<string, number>;

/** Swipe-row geometry: how far a row opens and the snap point (px). */
export const SWIPE_ROW_PX = { open: 168, snap: 84 } as const;
