import { type ReactNode, useState } from 'react';

import { cn } from '@/lib/utils.ts';
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
} from '@/shared/components/ResponsiveDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { AlertCircle, type AppIcon } from '@/shared/icons/index.ts';

import { settingsTileTone } from './settings-tile-tones.ts';

/** A phone sheet's buttons: 48px with 15px semibold labels (H:564–567). */
const PHONE_BUTTON_CLASS = 'max-sm:h-12 max-sm:text-[0.9375rem] max-sm:font-semibold';

/** Props of {@link SettingsConfirm}. */
export interface SettingsConfirmProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  body?: ReactNode;
  /** The sticker icon above the title (H:2920). */
  icon?: AppIcon;
  /** The sticker's pastel, by palette index. */
  tone?: number;
  primaryLabel: string;
  onPrimary: () => void | Promise<void>;
  /**
   * A solid destructive primary — only in delete confirmations. A danger card wears the
   * design's one danger sticker (alert-circle on pink, H:2920), whatever `icon` says.
   */
  danger?: boolean;
  /** A plan move's primary is the design's green (billing confirm, md:settings-billing.md "Footer"). */
  success?: boolean;
  /**
   * Keep [secondary][primary] side by side on a phone sheet too — the billing confirm's
   * "Not now | Upgrade" (md:settings-billing.md "Footer"); others stack.
   */
  rowOnPhone?: boolean;
  /** The secondary (Cancel); `null` hides it (recovery codes, H:7584). */
  secondaryLabel?: string | null;
  /** A third, alternative action between the two (H:2928). */
  altLabel?: string;
  onAlt?: () => void;
  /** The primary stays off until this is true (typed-name match, H:7900). */
  primaryEnabled?: boolean;
  /**
   * The primary waits on a typed name (H:7900): while off it stays the design's primary
   * fill and label at 45% (`stDlgPrimaryStyle`), not the muted disabled button.
   */
  typedMatch?: boolean;
  /** Not closable by overlay or Esc (secrets, D64; busy billing, B3). */
  locked?: boolean;
  children?: ReactNode;
  testId: string;
}

/**
 * The settings confirm card (H:2917–2934; md:settings-profile.md:47–55): a centred
 * 450px alertdialog — sticker, 20px Bricolage title, 15px body, any input or code
 * block, then [secondary][alt][primary] at 44px, each `flex 1 1 140px` — and a bottom
 * sheet on a phone (H:564–567). The primary shows a spinner while its promise runs
 * and the card stays open if it rejects.
 */
export function SettingsConfirm({
  open,
  onOpenChange,
  title,
  body,
  icon,
  tone: toneProp = 0,
  primaryLabel,
  onPrimary,
  danger = false,
  success = false,
  rowOnPhone = false,
  secondaryLabel,
  altLabel,
  onAlt,
  primaryEnabled = true,
  typedMatch = false,
  locked = false,
  children,
  testId,
}: SettingsConfirmProps) {
  const [busy, setBusy] = useState(false);
  const Icon = danger ? AlertCircle : icon;
  const tone = danger ? 1 : toneProp;
  const run = async () => {
    setBusy(true);
    try {
      await onPrimary();
    } catch {
      // The caller reports its own error; the card stays open for a retry.
    } finally {
      setBusy(false);
    }
  };
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(next) => {
        if (!next && (locked || busy)) return;
        onOpenChange(next);
      }}
    >
      <ResponsiveDialogContent
        role="alertdialog"
        data-testid={testId}
        className="sm:max-w-112.5 sm:gap-0 sm:rounded-3xl sm:p-7"
      >
        {Icon ? (
          <span
            aria-hidden="true"
            className={cn(
              'mx-5 inline-flex size-14.5 -rotate-6 items-center justify-center rounded-lg sm:mx-0',
              settingsTileTone(tone),
            )}
          >
            <Icon className="size-6.5" />
          </span>
        ) : null}
        <ResponsiveDialogTitle className="font-heading mt-4 text-xl leading-[1.15] font-extrabold tracking-[-0.03em] wrap-anywhere">
          {title}
        </ResponsiveDialogTitle>
        {body ? (
          <ResponsiveDialogDescription className="text-muted-foreground mt-2.5 text-[0.9375rem] leading-[1.55]">
            {body}
          </ResponsiveDialogDescription>
        ) : null}
        {children ? (
          <ResponsiveDialogBody className="mt-3.5">{children}</ResponsiveDialogBody>
        ) : null}
        {/* ≥640 the actions share a row ([secondary][alt][primary]); on a phone sheet they
            stack full width under a hairline, primary first and Cancel last (H:564–567),
            as 48px buttons with 15px semibold labels — or share a row (`rowOnPhone`). */}
        <ResponsiveDialogFooter
          className={cn(
            'mt-5.5 gap-2.5 sm:border-t-0 [&>*]:min-h-11 sm:[&>*]:flex-[1_1_8.75rem]',
            rowOnPhone
              ? 'max-sm:flex-row max-sm:[&>*]:flex-1'
              : 'max-sm:flex-col-reverse max-sm:items-stretch max-sm:[&>*]:w-full',
          )}
        >
          {secondaryLabel === null ? null : (
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={busy}
              data-testid={`${testId}-cancel`}
              // A destructive removal (`danger`) opens on Cancel/Keep, as the design does, so Enter
              // never runs it. Any other confirm takes the design's initial focus: its first text
              // field (the typed-name transfer, H:7900), else its primary (rotate, transfer, H:2928).
              data-autofocus={danger ? '' : undefined}
              className={PHONE_BUTTON_CLASS}
            >
              {secondaryLabel}
            </Button>
          )}
          {altLabel && onAlt ? (
            <Button
              type="button"
              variant="outline"
              onClick={onAlt}
              disabled={busy}
              data-testid={`${testId}-alt`}
              className={PHONE_BUTTON_CLASS}
            >
              {altLabel}
            </Button>
          ) : null}
          <Button
            type="button"
            variant={danger ? 'destructive' : 'default'}
            onClick={() => void run()}
            disabled={!primaryEnabled || busy}
            isLoading={busy}
            data-testid={`${testId}-confirm`}
            className={cn(
              PHONE_BUTTON_CLASS,
              success &&
                'bg-success-strong text-success-foreground hover:bg-success-strong/90',
              !primaryEnabled && 'opacity-45',
              typedMatch &&
                !danger &&
                'disabled:not-aria-busy:bg-primary disabled:not-aria-busy:text-primary-foreground disabled:not-aria-busy:opacity-45',
            )}
          >
            {primaryLabel}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
