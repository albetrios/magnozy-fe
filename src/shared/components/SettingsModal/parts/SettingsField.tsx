import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Label } from '@/shared/components/ui/label.tsx';
import { Switch } from '@/shared/components/ui/switch.tsx';

/**
 * A labelled settings field (H:7525 `field`): a 13.5px/600 label, the control (48px,
 * 12px corners at settings density, H:1115) and a 12.5px muted hint or error.
 */
export function SettingsField({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: ReactNode;
  htmlFor: string;
  hint?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
}) {
  return (
    // A text field in a settings panel is 40px tall on desktop and 46px on phones (the
    // design's `[data-fw-stpanel] input` and its field style).
    <div className="flex flex-col gap-1.5 [&_[data-slot=input]]:min-h-10 max-md:[&_[data-slot=input]]:min-h-11.5">
      <Label htmlFor={htmlFor} className="text-[0.84375rem] font-semibold">
        {label}
      </Label>
      {children}
      {error ? (
        <p role="alert" className="text-destructive text-[0.78125rem]">
          {error}
        </p>
      ) : null}
      {!error && hint ? (
        <p className="text-muted-foreground text-[0.78125rem]">{hint}</p>
      ) : null}
    </div>
  );
}

/**
 * The inline save bar (D55; H:7527 `save`): the primary button — disabled and muted
 * until there is something valid to save, 180ms colour change — and the hint beside
 * it ("You have unsaved changes." / "Your name can't be empty."). Full width on a
 * phone, never sticky.
 */
export function SettingsSaveBar({
  label,
  enabled,
  pending = false,
  hint,
  testId,
  type = 'submit',
  onClick,
  stickyOnPhone = false,
}: {
  label: string;
  enabled: boolean;
  pending?: boolean;
  hint?: string;
  testId: string;
  type?: 'submit' | 'button';
  onClick?: () => void;
  /**
   * ≤767 the bar pins to the bottom of the scrolling page over the form (Profile:
   * "Save is a full-width sticky bar at the bottom"; supersedes AMBER D55 there).
   */
  stickyOnPhone?: boolean;
}) {
  return (
    // Over a hairline, the hint before the button, both at the inline end (H:2789–2790); a phone
    // stacks them full width.
    <div
      data-sticky={stickyOnPhone || undefined}
      className={cn(
        'mt-1 flex flex-wrap items-center justify-end gap-3 border-t pt-4 max-md:gap-2',
        stickyOnPhone &&
          'max-md:bg-card max-md:sticky max-md:bottom-0 max-md:z-10 max-md:pb-[calc(0.75rem+env(safe-area-inset-bottom,0rem))]',
      )}
    >
      {hint ? (
        <p
          aria-live="polite"
          className="text-muted-foreground text-[0.8125rem] max-md:basis-full"
        >
          {hint}
        </p>
      ) : null}
      <Button
        type={type}
        onClick={onClick}
        disabled={!enabled}
        isLoading={pending}
        data-testid={testId}
        className="min-h-11 rounded-md px-5 font-bold transition-colors duration-180 max-md:w-full"
      >
        {label}
      </Button>
    </div>
  );
}

/**
 * A settings switch (settings-notifications.md › Switch): a 36×20 track, `switch-on` green
 * while on, with the 16px knob travelling 16px — the shadcn switch, sized to the design.
 */
export function SettingsSwitch({ className, ...props }: ComponentProps<typeof Switch>) {
  return (
    <Switch
      className={cn(
        'data-[state=checked]:bg-switch-on h-5 w-9 [&>[data-slot=switch-thumb][data-state=checked]]:translate-x-4 rtl:[&>[data-slot=switch-thumb][data-state=checked]]:-translate-x-4',
        className,
      )}
      {...props}
    />
  );
}
