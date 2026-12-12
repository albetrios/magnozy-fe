import type { ReactNode } from 'react';

import { Button } from '@/shared/components/ui/button.tsx';
import { Label } from '@/shared/components/ui/label.tsx';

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
    <div className="flex flex-col gap-1.5">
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
}: {
  label: string;
  enabled: boolean;
  pending?: boolean;
  hint?: string;
  testId: string;
  type?: 'submit' | 'button';
  onClick?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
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
      {hint ? (
        <p aria-live="polite" className="text-muted-foreground text-[0.8125rem]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
