import { type ReactNode, useId } from 'react';

/**
 * Props for the builder's labelled `Field`: the label, optional help and a render
 * function for the control.
 */
export interface FieldProps {
  label: string;
  help?: ReactNode;
  /** Renders the control with the id its label points at. */
  children: (id: string) => ReactNode;
}

/** A labelled builder control: the label above, the control, then an optional help line. */
export function Field({ label, help, children }: FieldProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[0.8125rem] font-semibold">
        {label}
      </label>
      {children(id)}
      {help ? <p className="text-muted-foreground text-[0.78125rem]">{help}</p> : null}
    </div>
  );
}
