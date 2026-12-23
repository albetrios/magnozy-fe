import { AlertDialog as AlertDialogPrimitive } from 'radix-ui';
import {
  type ComponentProps,
  type ComponentType,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useRef,
} from 'react';

import { cn } from '@/lib/utils.ts';
import {
  AlertDialog,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog.tsx';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@/shared/components/ui/drawer.tsx';
import { markOpenFocus } from '@/shared/components/ui/initial-focus.ts';
import { useViewportTier } from '@/shared/hooks/useViewportTier/index.ts';
import type { AppIcon } from '@/shared/icons/index.ts';

import {
  CONFIRM_ICON_TONE_CLASS,
  CONFIRM_TEST_IDS,
  type ConfirmIconTone,
  type ConfirmLayout,
} from './confirm-dialog.constants.ts';

/** Props of {@link ConfirmPanel}. */
export interface ConfirmPanelProps {
  open: boolean;
  /**
   * "Keep it": the backdrop, Esc and — on the sheet — a drag down all call it
   * (the design draws no ×; the safe button is the way out). Without it
   * nothing dismisses the confirm: the session warning, which owes an
   * explicit answer.
   */
  onDismiss?: () => void;
  /** The write (or the sign-out) is in flight: every exit is held and the confirm reads busy. */
  busy?: boolean;
  /** "<Action> this <record type>?" — the confirm's accessible name. */
  title: string;
  /**
   * ONE element under the title — the record pill and the effect line, or a
   * sentence — and the confirm's accessible description. It takes the
   * description slot's props (`asChild`: the id `aria-describedby` points at),
   * so it is a DOM element or a component that spreads them onto one.
   */
  description: ReactElement;
  /** Between the header and the footer: the reason chips and the note. */
  children?: ReactNode;
  /** The footer's controls, sized for the frame with {@link CONFIRM_BUTTON_CLASS}. */
  footer: (layout: ConfirmLayout) => ReactNode;
  /** What takes focus on open: the option that loses nothing ("Keep it", "Stay signed in"). */
  initialFocusRef: RefObject<HTMLElement | null>;
  /**
   * Runs as the confirm closes, before focus goes back to its opener: `true` when it moved focus
   * itself — a field the confirm's write refused — so the opener does not take it back.
   */
  takeFocusOnClose?: () => boolean;
  /** The confirm's root test id. */
  testId: string;
  /** The design's sticker above the title (H:2920): an icon on a tilted pastel tile. */
  icon?: AppIcon;
  /** The sticker's pastel; blush (the danger pink) by default. */
  iconTone?: ConfirmIconTone;
  /**
   * On the phone sheet, stack the actions full width — the action on top,
   * the safe choice last: a destructive confirm (three choices stack anyway).
   */
  stacked?: boolean;
}

type TextSlot = ComponentType<ComponentProps<typeof AlertDialogTitle>>;

/** What both frames render — the initial focus is already in the focus handlers. */
interface FrameProps extends Omit<
  ConfirmPanelProps,
  'initialFocusRef' | 'takeFocusOnClose'
> {
  onOpenAutoFocus: (event: Event) => void;
  onCloseAutoFocus: (event: Event) => void;
}

/**
 * Focus starts on `initialFocusRef` and goes back to whatever was focused when
 * the confirm opened: it is opened from state, not a Radix trigger, so Radix
 * has nothing to hand focus back to and it fell to `<body>`. A confirm that
 * removed its opener (a deleted row) leaves focus to Radix.
 */
function useConfirmFocus(
  initialFocusRef: RefObject<HTMLElement | null>,
  takeFocusOnClose: (() => boolean) | undefined,
) {
  const returnFocusRef = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: (event: Event) => {
      const previous = document.activeElement;
      returnFocusRef.current = previous instanceof HTMLElement ? previous : null;
      event.preventDefault();
      markOpenFocus(initialFocusRef.current);
      initialFocusRef.current?.focus({ preventScroll: true });
    },
    onCloseAutoFocus: (event: Event) => {
      if (takeFocusOnClose?.()) {
        event.preventDefault();
        return;
      }
      const target = returnFocusRef.current;
      if (!target?.isConnected) return;
      event.preventDefault();
      target.focus();
    },
  };
}

/** Title and description — the same in the panel and the sheet (H:2920). */
function ConfirmHeader({
  layout,
  title,
  description,
  Title,
  Description,
  icon: Icon,
  iconTone = 'blush',
}: {
  layout: ConfirmLayout;
  title: string;
  description: ReactElement;
  Title: TextSlot;
  Description: TextSlot;
  icon?: AppIcon;
  iconTone?: ConfirmIconTone;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2.5',
        layout === 'panel' ? 'px-7 pt-7' : 'px-4 pt-7',
      )}
    >
      {Icon ? (
        <span
          aria-hidden="true"
          data-testid={CONFIRM_TEST_IDS.icon}
          className={cn(
            'mb-2 inline-flex size-14.5 -rotate-6 items-center justify-center self-start rounded-xl',
            CONFIRM_ICON_TONE_CLASS[iconTone],
          )}
        >
          <Icon className="size-6.5" />
        </span>
      ) : null}
      <Title
        className={cn(
          // The design's dialog title (prototype css "heading scale"): 20px on the
          // panel, 22px on the phone sheet, 1.15 leading, -.03em.
          'font-heading leading-[1.15] font-extrabold tracking-[-0.03em] text-pretty',
          layout === 'panel' ? 'text-xl' : 'text-[1.375rem]',
        )}
      >
        {title}
      </Title>
      <Description asChild>{description}</Description>
    </div>
  );
}

/**
 * The actions: two equal-width buttons filling the row (no footer band). On the
 * phone sheet the row sticks to the bottom over a hairline, and a destructive
 * confirm — or one with three choices — stacks them full width, the action on
 * top and the safe choice last (prototype css "every popup is a bottom sheet").
 */
function ConfirmFooter({
  layout,
  stacked,
  children,
}: {
  layout: ConfirmLayout;
  stacked: boolean;
  children: ReactNode;
}) {
  return (
    <div
      data-slot="confirm-actions"
      data-stacked={stacked || undefined}
      className={cn(
        'flex shrink-0 flex-wrap gap-2.5',
        layout === 'panel'
          ? 'mt-auto px-7 pt-5.5 pb-7'
          : 'bg-card border-muted sticky bottom-0 mt-5 flex-nowrap gap-3 border-t px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom,0rem))] has-[>button:nth-of-type(3)]:flex-col-reverse has-[>button:nth-of-type(3)]:gap-2 data-stacked:flex-col-reverse data-stacked:gap-2',
      )}
    >
      {children}
    </div>
  );
}

/** From `md`: a centred alert dialog (D160) over a blurred scrim. */
function ConfirmEndPanel({
  open,
  onDismiss,
  busy = false,
  title,
  description,
  children,
  footer,
  testId,
  icon,
  iconTone,
  stacked = false,
  onOpenAutoFocus,
  onCloseAutoFocus,
}: FrameProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onDismiss?.();
      }}
    >
      <AlertDialogPrimitive.Portal>
        {/* The backdrop is "Keep it" too: an alert dialog ignores outside
            presses, so the overlay answers its own click. */}
        <AlertDialogPrimitive.Overlay
          data-slot="alert-dialog-overlay"
          onClick={onDismiss}
          className="bg-overlay/52 animate-backdrop-in z-overlay fixed inset-0 backdrop-blur-xs"
        />
        <AlertDialogPrimitive.Content
          data-layout="panel"
          data-testid={testId}
          aria-busy={busy || undefined}
          onOpenAutoFocus={onOpenAutoFocus}
          onCloseAutoFocus={onCloseAutoFocus}
          data-slot="alert-dialog-content"
          className="bg-card text-card-foreground animate-dialog-pop z-overlay fixed inset-0 m-auto flex h-fit max-h-[calc(100dvh-2.5rem)] w-[min(28.125rem,calc(100vw-2.5rem))] flex-col overflow-y-auto rounded-2xl outline-none"
        >
          <ConfirmHeader
            layout="panel"
            title={title}
            description={description}
            Title={AlertDialogTitle}
            Description={AlertDialogDescription}
            icon={icon}
            iconTone={iconTone}
          />
          {children ? (
            <div className="flex min-h-0 flex-col px-7 pt-4">{children}</div>
          ) : null}
          <ConfirmFooter layout="panel" stacked={stacked}>
            {footer('panel')}
          </ConfirmFooter>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialog>
  );
}

/** Below `md`: a bottom sheet — a grab bar, the actions pinned over the safe area. */
function ConfirmSheet({
  open,
  onDismiss,
  busy = false,
  title,
  description,
  children,
  footer,
  testId,
  icon,
  iconTone,
  stacked = false,
  onOpenAutoFocus,
  onCloseAutoFocus,
}: FrameProps) {
  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        if (!next) onDismiss?.();
      }}
      dismissible={onDismiss !== undefined && !busy}
    >
      <DrawerContent
        role="alertdialog"
        showHandle={false}
        overlayClassName="bg-overlay/52 backdrop-blur-xs"
        data-layout="sheet"
        data-testid={testId}
        aria-busy={busy || undefined}
        onOpenAutoFocus={onOpenAutoFocus}
        onCloseAutoFocus={onCloseAutoFocus}
        data-slot="drawer-content"
        className="bg-card text-card-foreground border-0 outline-none data-[vaul-drawer-direction=bottom]:max-h-[92dvh] data-[vaul-drawer-direction=bottom]:rounded-t-3xl data-[vaul-drawer-direction=bottom]:border-t-0"
      >
        <div
          aria-hidden="true"
          data-slot="pill"
          className="bg-border-strong absolute inset-x-0 top-2 mx-auto h-1.25 w-11 rounded-full"
        />
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
          <ConfirmHeader
            layout="sheet"
            title={title}
            description={description}
            Title={DrawerTitle}
            Description={DrawerDescription}
            icon={icon}
            iconTone={iconTone}
          />
          {children ? (
            <div className="flex min-h-0 flex-col px-4 pt-4">{children}</div>
          ) : null}
        </div>
        <ConfirmFooter layout="sheet" stacked={stacked}>
          {footer('sheet')}
        </ConfirmFooter>
      </DrawerContent>
    </Drawer>
  );
}

/**
 * Every confirm's frame (prototype H:2918–2934, KICKOFF §3.5): a centred
 * alert dialog from `md` (D160), a bottom sheet with a grab bar below —
 * `role="alertdialog"` over the blurred 52% scrim, the sticker, the display
 * title and its description, an optional body, and two equal-width actions. The plain
 * confirm, the reason confirm and the session warning all render in it, so
 * every confirm reads the same. Focus starts on `initialFocusRef` and returns
 * to whatever was focused when it opened.
 */
export function ConfirmPanel({
  initialFocusRef,
  takeFocusOnClose,
  ...frame
}: ConfirmPanelProps) {
  const tier = useViewportTier();
  const focus = useConfirmFocus(initialFocusRef, takeFocusOnClose);
  return tier === 'phone' ? (
    <ConfirmSheet {...frame} {...focus} />
  ) : (
    <ConfirmEndPanel {...frame} {...focus} />
  );
}
