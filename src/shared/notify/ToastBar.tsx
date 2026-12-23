import type * as React from 'react';

import { cn } from '@/lib/utils.ts';
import { X } from '@/shared/icons/index.ts';

/**
 * The app's one toast (launch KICKOFF §3.5, H:4642): a card surface with a
 * status dot, radius 12, the `pop` shadow, dropping in over 280ms; the action
 * ("Undo", "Retry") as a small link-coloured button; its width fits the
 * message. It has no close button because every one of its toasts
 * leaves on a timer; a toast with no timer ("Update available") gets a small
 * dismiss × after its action. Presentational and free of Sonner, so the
 * immediate host draws the same bar before Sonner's chunk arrives.
 */
export function ToastBar({
  title,
  description,
  action,
  onAction,
  dismiss,
  onDismiss,
  onButtonPointerDown,
  pending = false,
  alert = false,
}: {
  title: string;
  description?: string;
  action?: { label: string };
  onAction?: () => void;
  /** The dismiss ×, for a toast with no timer; `label` is its accessible name. */
  dismiss?: { label: string };
  onDismiss?: () => void;
  /** Pointer-down on the action or the × (Sonner's swipe handlers must not see it). */
  onButtonPointerDown?: (event: React.PointerEvent) => void;
  /**
   * Drawn by the immediate host, before Sonner. It announces the message
   * itself (an `output`, an alert for failures); under Sonner the toaster's
   * own live region does.
   */
  pending?: boolean;
  /** A failure — announced assertively by the immediate host. */
  alert?: boolean;
}) {
  const message = (
    <>
      {title}
      {description ? <span className="opacity-80"> · {description}</span> : null}
    </>
  );
  return (
    <div
      data-slot="toast"
      data-testid="app-toast"
      data-toast-pending={pending || undefined}
      className="bg-card text-card-foreground border-border text-body animate-toast-drop pointer-events-auto mx-auto flex w-fit max-w-full items-center gap-3 rounded-md border px-4 py-2.5 whitespace-pre-line shadow-(--elevation-menu)"
    >
      <span
        aria-hidden="true"
        data-slot="toast-dot"
        className={cn(
          'size-2 flex-none rounded-full',
          alert ? 'bg-destructive' : 'bg-success',
        )}
      />
      {pending ? (
        <output role={alert ? 'alert' : undefined} className="block min-w-0">
          {message}
        </output>
      ) : (
        <p className="min-w-0">{message}</p>
      )}
      {action ? (
        <button
          type="button"
          data-slot="button"
          data-testid="toast-action"
          onPointerDown={onButtonPointerDown}
          onClick={onAction}
          className="text-link hover:text-link-hover hover:bg-accent text-detail flex-none rounded-sm px-2.5 py-1 font-semibold transition-colors"
        >
          {action.label}
        </button>
      ) : null}
      {dismiss ? (
        <button
          type="button"
          data-slot="button"
          data-testid="toast-dismiss"
          aria-label={dismiss.label}
          title={dismiss.label}
          onPointerDown={onButtonPointerDown}
          onClick={onDismiss}
          className="text-muted-foreground hover:text-foreground hover:bg-muted -me-1.5 flex size-6 flex-none items-center justify-center rounded-sm transition-colors"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
