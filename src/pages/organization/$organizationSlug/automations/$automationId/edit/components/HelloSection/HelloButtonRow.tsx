import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Input } from '@/shared/components/ui/input.tsx';
import { ArrowRight, LinkIcon, X } from '@/shared/icons/index.ts';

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

/** The prototype's order: opens a link, then sends your next step. */
const ACTIONS = ['link', 'next'] as const;

/** One hello button: its label, what it does (next step / link) and, for a link, the address. */
export function HelloButtonRow({
  index,
  button,
  onChange,
  onRemove,
}: HelloButtonRowProps) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    // One row, as in the prototype (`data-fw-hellorow`): the label, the two-way switch (link /
    // next step), then the address or "sends your next step", and the remove button.
    // On a phone it is a grid: the label (and remove) on top, the switch and its effect below.
    <div
      data-slot="hello-button"
      className="flex items-center gap-1.75 max-md:grid max-md:grid-cols-[auto_minmax(0,1fr)_1.875rem] max-md:gap-y-1.5"
    >
      <Input
        value={button.title}
        onChange={(event) => onChange({ ...button, title: event.target.value })}
        maxLength={BUILDER_LIMITS.buttonTitle}
        placeholder={t(KEYS.hello.buttonPlaceholder)}
        aria-label={`${t(KEYS.hello.buttonPlaceholder)} ${index + 1}`}
        data-testid={`builder-hello-button-${index}`}
        className="bg-background min-h-10 min-w-0 flex-[1_1_9.375rem] text-center font-bold max-md:col-span-2 max-md:row-start-1"
      />
      <fieldset
        data-slot="card"
        aria-label={t(KEYS.hello.action)}
        className="bg-card m-0 flex min-w-0 flex-none gap-0.5 rounded-md border-[1.5px] p-1 max-md:col-start-1 max-md:row-start-2"
      >
        {ACTIONS.map((action) => {
          const Icon = action === 'next' ? ArrowRight : LinkIcon;
          const label = t(action === 'next' ? KEYS.hello.next : KEYS.hello.link);
          const pressed = button.action === action;
          return (
            <button
              key={action}
              type="button"
              aria-pressed={pressed}
              aria-label={label}
              title={label}
              onClick={() => onChange({ ...button, action })}
              data-testid={`builder-hello-action-${index}-${action}`}
              data-slot="icon-button"
              className={cn(
                'flex h-8 w-8.5 items-center justify-center rounded-sm',
                pressed ? 'bg-foreground text-background' : 'hover:bg-muted',
              )}
            >
              <Icon aria-hidden className="size-4" />
            </button>
          );
        })}
      </fieldset>
      {button.action === 'link' ? (
        <Input
          type="url"
          inputMode="url"
          value={button.url}
          onChange={(event) => onChange({ ...button, url: event.target.value })}
          placeholder={t(KEYS.hello.url)}
          aria-label={t(KEYS.hello.url)}
          data-testid={`builder-hello-url-${index}`}
          className="min-h-10 min-w-0 flex-[1.4_1_9.375rem] font-mono max-md:col-span-2 max-md:col-start-2 max-md:row-start-2"
        />
      ) : (
        <span className="text-muted-foreground min-w-0 flex-[1.4_1_9.375rem] text-[0.78125rem] max-md:col-span-2 max-md:col-start-2 max-md:row-start-2">
          {t(KEYS.hello.next)}
        </span>
      )}
      {onRemove ? (
        <button
          type="button"
          data-slot="icon-button"
          onClick={onRemove}
          aria-label={t(KEYS.hello.remove)}
          className="text-muted-foreground hover:text-foreground flex size-8 shrink-0 items-center justify-center rounded-sm max-md:col-start-3 max-md:row-start-1"
        >
          <X aria-hidden className="size-3.5" />
        </button>
      ) : (
        <span
          aria-hidden
          className="w-7.5 flex-none max-md:col-start-3 max-md:row-start-1"
        />
      )}
    </div>
  );
}
