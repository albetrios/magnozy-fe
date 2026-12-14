import { Fragment, useId } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Input } from '@/shared/components/ui/input.tsx';
import { X } from '@/shared/icons/index.ts';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { BUILDER_LIMITS, type HelloButton } from '../../edit.contracts.ts';

/**
 * Props for one button row of the builder's hello message: the button, its index and its
 * change and remove handlers.
 */
export interface HelloButtonRowProps {
  index: number;
  button: HelloButton;
  onChange: (next: HelloButton) => void;
  /** Absent for the last button left. */
  onRemove?: () => void;
}

const ACTIONS = ['next', 'link'] as const;

/** One hello button: its label, what it does (next step / link) and, for a link, the address. */
export function HelloButtonRow({
  index,
  button,
  onChange,
  onRemove,
}: HelloButtonRowProps) {
  const { t } = useTranslation(BUILDER_NS);
  const actionName = useId();
  return (
    <div
      data-slot="hello-button"
      className="bg-muted/40 flex flex-col gap-2 rounded-xl border p-3"
    >
      <div className="flex items-center gap-2">
        <Input
          value={button.title}
          onChange={(event) => onChange({ ...button, title: event.target.value })}
          maxLength={BUILDER_LIMITS.buttonTitle}
          placeholder={t(KEYS.hello.buttonPlaceholder)}
          aria-label={`${t(KEYS.hello.buttonPlaceholder)} ${index + 1}`}
          data-testid={`builder-hello-button-${index}`}
        />
        {onRemove ? (
          <button
            type="button"
            data-slot="icon-button"
            onClick={onRemove}
            aria-label={t(KEYS.hello.remove)}
            className="text-muted-foreground hover:text-foreground flex size-8 shrink-0 items-center justify-center rounded-md"
          >
            <X aria-hidden className="size-4" />
          </button>
        ) : null}
      </div>
      <div role="radiogroup" aria-label={t(KEYS.hello.action)} className="flex gap-1.5">
        {ACTIONS.map((action) => (
          <Fragment key={action}>
            <input
              id={`${actionName}-${action}`}
              type="radio"
              name={actionName}
              value={action}
              checked={button.action === action}
              onChange={() => onChange({ ...button, action })}
              className="sr-only"
            />
            <label
              data-testid={`builder-hello-action-${index}-${action}`}
              htmlFor={`${actionName}-${action}`}
              data-slot="pill"
              className={cn(
                'relative inline-block cursor-pointer rounded-full border px-3 py-1 text-[0.78125rem] font-semibold',
                '[:focus-visible+&]:outline-ring [:focus-visible+&]:outline-2 [:focus-visible+&]:outline-offset-2',
                button.action === action
                  ? 'border-primary bg-primary/8'
                  : 'hover:bg-muted',
              )}
            >
              {t(action === 'next' ? KEYS.hello.next : KEYS.hello.link)}
            </label>
          </Fragment>
        ))}
      </div>
      {button.action === 'link' ? (
        <Input
          type="url"
          inputMode="url"
          value={button.url}
          onChange={(event) => onChange({ ...button, url: event.target.value })}
          placeholder={t(KEYS.hello.url)}
          aria-label={t(KEYS.hello.url)}
          data-testid={`builder-hello-url-${index}`}
        />
      ) : null}
    </div>
  );
}
