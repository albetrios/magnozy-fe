import { type ReactNode, useId } from 'react';

import { drawerFieldErrorId } from '@/shared/components/DrawerField/index.ts';

/**
 * Props for the builder's labelled `Field`: the label, optional help, the field's error and a
 * render function for the control.
 */
export interface FieldProps {
  label: string;
  help?: ReactNode;
  /** The field's error (the server's message for it), shown under the control. */
  error?: string;
  /** Test id on the error line. */
  errorTestId?: string;
  /**
   * Renders the control with the id its label points at, and the id of the error line while
   * there is one (the control's `aria-describedby`).
   */
  children: (id: string, errorId: string | undefined) => ReactNode;
}

/**
 * A labelled builder control: the label above, the control, then an optional help line and
 * the field's error. The error is read through the control it describes, which a refused save
 * focuses — no live region on top, so it is announced once.
 */
export function Field({ label, help, error, errorTestId, children }: FieldProps) {
  const id = useId();
  const errorId = error ? drawerFieldErrorId(id) : undefined;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[0.8125rem] font-semibold">
        {label}
      </label>
      {children(id, errorId)}
      {help ? <p className="text-muted-foreground text-[0.78125rem]">{help}</p> : null}
      {error ? (
        <p
          id={errorId}
          data-testid={errorTestId}
          className="text-destructive text-[0.78125rem]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
