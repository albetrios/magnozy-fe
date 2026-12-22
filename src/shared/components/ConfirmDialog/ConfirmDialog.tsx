import { type ReactNode, type RefObject, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/components/ui/button.tsx';
import { markOpenFocus } from '@/shared/components/ui/initial-focus.ts';
import type { AppIcon } from '@/shared/icons/index.ts';

import {
  CONFIRM_BUTTON_CLASS,
  CONFIRM_KEYS,
  CONFIRM_NS,
  CONFIRM_TEST_IDS,
  type ConfirmIconTone,
  type ConfirmLayout,
} from './confirm-dialog.constants.ts';
import { ConfirmPanel } from './confirm-panel.tsx';
import { runConfirmedWrite } from './confirmed-write.ts';
import { ReasonConfirm, type ReasonConfirmProps } from './ReasonConfirm.tsx';

/** A plain confirm's own test ids, for a surface whose specs already name them. */
export type ConfirmTestIds = Partial<Record<'dialog' | 'cancel' | 'accept', string>>;

/** The confirm every platform surface uses — `ConfirmDialog` without `reason`. */
export interface PlainConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  /** The action's label; "Confirm" by default. */
  confirmLabel?: string;
  /** The dismiss button's label; "Cancel" by default. */
  cancelLabel?: string;
  /** Style the confirm button as a destructive (red) action. */
  destructive?: boolean;
  /** The surface's own test ids; `confirm-dialog` / `-cancel` / `-accept` otherwise. */
  testIds?: ConfirmTestIds;
  /** The design's sticker above the title (H:2920). */
  icon?: AppIcon;
  /** The sticker's pastel; blush by default. */
  iconTone?: ConfirmIconTone;
  /**
   * Runs as the confirm closes: `true` when it moved focus itself (a field its write refused),
   * so focus does not go back to the opener.
   */
  takeFocusOnClose?: () => boolean;
  /** Absent here: setting it switches to the reason confirm. */
  reason?: never;
  /** Runs on confirm. If it resolves the dialog closes; if it throws it stays
   * open (the caller surfaces the error, e.g. via `notify`). */
  onConfirm: () => void | Promise<void>;
}

/**
 * Props of {@link ConfirmDialog}: the plain confirm, or — with `reason` — the
 * reason confirm whose `onConfirm` receives the picked reason and note. Both
 * take the same frame: the end panel from `md`, the bottom sheet below.
 */
export type ConfirmDialogProps = PlainConfirmDialogProps | ReasonConfirmProps;

/** What the plain confirm's footer draws. */
interface PlainConfirmFooterOptions {
  busy: boolean;
  destructive: boolean;
  testIds: ConfirmTestIds | undefined;
  /** "Cancel" — the initial focus of a destructive confirm. */
  cancelRef: RefObject<HTMLButtonElement | null>;
  /** The action — the initial focus of any other confirm. */
  acceptRef: RefObject<HTMLButtonElement | null>;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}

/** The plain confirm's footer — Cancel and the action — sized for the frame's `layout`. */
function plainConfirmFooter(
  layout: ConfirmLayout,
  {
    busy,
    destructive,
    testIds,
    cancelRef,
    acceptRef,
    cancelLabel,
    confirmLabel,
    onCancel,
    onConfirm,
  }: PlainConfirmFooterOptions,
) {
  return (
    <>
      <Button
        ref={cancelRef}
        type="button"
        variant="outline"
        disabled={busy}
        onClick={onCancel}
        data-testid={testIds?.cancel ?? CONFIRM_TEST_IDS.cancel}
        className={CONFIRM_BUTTON_CLASS[layout]}
      >
        {cancelLabel}
      </Button>
      <Button
        ref={acceptRef}
        type="button"
        variant={destructive ? 'destructive' : 'default'}
        onClick={onConfirm}
        disabled={busy}
        isLoading={busy}
        data-testid={testIds?.accept ?? CONFIRM_TEST_IDS.accept}
        className={CONFIRM_BUTTON_CLASS[layout]}
      >
        {confirmLabel}
      </Button>
    </>
  );
}

/**
 * The plain confirm in the confirm frame: title, optional description, Cancel
 * and the action. As the design's focus manager does, a destructive confirm
 * opens on the safe choice (Cancel) and any other on its action; on close focus
 * goes back to whatever was focused when it opened.
 */
function PlainConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive = false,
  testIds,
  icon,
  iconTone,
  takeFocusOnClose,
  onConfirm,
}: Omit<PlainConfirmDialogProps, 'reason'>) {
  const { t } = useTranslation(CONFIRM_NS);
  const [busy, setBusy] = useState(false);
  // `busy` lands a render late; the ref drops a second click inside that frame.
  const busyRef = useRef(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const acceptRef = useRef<HTMLButtonElement>(null);

  // A confirm that turns into the next one while it stays open (go live answered "can't go
  // live yet") is a new confirm to the user: once the write settles, its initial focus moves
  // to the new action and rings it (D174), as a fresh open would. Radix fires no second
  // open-autofocus, and the action it had focused was disabled while busy.
  const shownTitleRef = useRef<string | null>(null);
  useEffect(() => {
    if (!open) {
      shownTitleRef.current = null;
      return;
    }
    if (busy) return;
    const previous = shownTitleRef.current;
    shownTitleRef.current = title;
    if (previous === null || previous === title) return;
    const target = (destructive ? cancelRef : acceptRef).current;
    markOpenFocus(target);
    target?.focus({ preventScroll: true });
  }, [open, busy, title, destructive]);

  // Every exit — Cancel, the backdrop, Esc, a drag — is held while the write runs.
  const dismiss = () => {
    if (!busyRef.current) onOpenChange(false);
  };

  const handleConfirm = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      await runConfirmedWrite(onConfirm);
      onOpenChange(false);
    } catch {
      // Keep the dialog open — the caller is responsible for surfacing the error.
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <ConfirmPanel
      open={open}
      onDismiss={dismiss}
      busy={busy}
      title={title}
      description={
        description ? (
          <div className="text-muted-foreground text-[0.9375rem] leading-relaxed text-pretty">
            {description}
          </div>
        ) : (
          <div className="sr-only">{t(CONFIRM_KEYS.fallbackDescription)}</div>
        )
      }
      initialFocusRef={destructive ? cancelRef : acceptRef}
      takeFocusOnClose={takeFocusOnClose}
      testId={testIds?.dialog ?? CONFIRM_TEST_IDS.dialog}
      icon={icon}
      iconTone={iconTone}
      stacked={destructive}
      footer={(layout) =>
        plainConfirmFooter(layout, {
          busy,
          destructive,
          testIds,
          cancelRef,
          acceptRef,
          cancelLabel: cancelLabel ?? t(CONFIRM_KEYS.cancel),
          confirmLabel: confirmLabel ?? t(CONFIRM_KEYS.accept),
          onCancel: dismiss,
          onConfirm: handleConfirm,
        })
      }
    />
  );
}

/**
 * Shared confirmation for destructive / irreversible actions, in one frame for
 * every surface: a full-height panel at the inline end from `md`, a bottom
 * sheet below (`ConfirmPanel`). By default the plain confirm (remove a member,
 * delete a role or API key, delete an organization, discard changes); with
 * `reason` the organization rooms' reason confirm — the schema's `delete_reason`
 * chips, a note, and Undo for 10s after the write. Either way it
 * holds its busy state across the async confirm and blocks dismissal while in
 * flight.
 */
export function ConfirmDialog(props: ConfirmDialogProps) {
  if (props.reason) return <ReasonConfirm {...props} />;
  return <PlainConfirmDialog {...props} />;
}
