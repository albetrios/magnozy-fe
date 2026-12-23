import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Switch } from '@/shared/components/ui/switch.tsx';
import { Textarea } from '@/shared/components/ui/textarea.tsx';
import { Plus } from '@/shared/icons/index.ts';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import {
  BUILDER_LIMITS,
  type BuilderValues,
  type HelloButton,
} from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';
import { HelloButtonRow } from './HelloButtonRow.tsx';
import { HelloToolbar } from './HelloToolbar.tsx';

const DIRTY = { shouldDirty: true } as const;

/** A fresh React key for one hello button row — the buttons carry no id of their own. */
const newRowKey = () => crypto.randomUUID();

/** `keys` cut or grown to `length`, keeping the keys of the rows that stay. */
function resizeKeys(keys: readonly string[], length: number): string[] {
  const kept = keys.slice(0, length);
  return [...kept, ...Array.from({ length: length - kept.length }, newRowKey)];
}

/**
 * "Say hello first": the opening message in its composer card (version chip, Add their name,
 * AI) and up to 3 buttons. A button either sends the next
 * step or opens a link (https only, D36); at least one must send the next step.
 */
export function HelloSection({ onHover }: { onHover?: SectionHover }) {
  const { t } = useTranslation(BUILDER_NS);
  const { register, setValue, control } = useFormContext<BuilderValues>();
  const text = useWatch({ control, name: 'helloText' });
  const [on, setOn] = useBuilderField('helloOn');
  const [buttons, setButtons] = useBuilderField('helloButtons');
  // One stable key per row, moved with the row on remove, so a row keeps its focus and input
  // state; a reset from outside (load, discard) can change the count, so it resizes here.
  const [rowKeys, setRowKeys] = useState<string[]>(() => buttons.map(newRowKey));
  if (rowKeys.length !== buttons.length) {
    setRowKeys(resizeKeys(rowKeys, buttons.length));
  }

  const change = (index: number, next: HelloButton) =>
    setButtons(buttons.map((button, at) => (at === index ? next : button)));
  const remove = (index: number) => {
    setRowKeys(rowKeys.filter((_, at) => at !== index));
    setButtons(buttons.filter((_, at) => at !== index));
  };
  /** A draft made outside the builder (onboarding) has no hello yet: turning it on starts one. */
  const turn = (next: boolean) => {
    setOn(next);
    if (!next || text.trim() || buttons.length > 0) return;
    setValue('helloText', t(KEYS.seed.helloText), DIRTY);
    setButtons([{ title: t(KEYS.seed.helloButton), action: 'next', url: '' }]);
  };
  const add = () => {
    setRowKeys([...rowKeys, newRowKey()]);
    setButtons([...buttons, { title: '', action: 'link', url: '' }]);
  };

  const toggle = (
    <Switch
      checked={on}
      onCheckedChange={turn}
      aria-label={t(KEYS.hello.switchAria)}
      data-testid="builder-hello-switch"
    />
  );
  return (
    <SectionShell
      step="hello"
      title={t(KEYS.hello.title)}
      action={toggle}
      on={on}
      onHover={onHover}
    >
      {on ? (
        // One box, as in the prototype (`data-fw-hellobox`): the toolbar, the message, then the
        // buttons under a divider.
        <div
          data-slot="card"
          className="bg-card flex flex-col overflow-hidden rounded-lg border-[1.5px]"
        >
          <div className="px-3 py-2">
            <HelloToolbar
              text={text}
              onText={(next) => setValue('helloText', next, DIRTY)}
            />
          </div>
          <Textarea
            {...register('helloText')}
            aria-label={t(KEYS.hello.message)}
            maxLength={BUILDER_LIMITS.buttonText}
            placeholder={t(KEYS.hello.placeholder)}
            data-testid="builder-hello-text"
            className="rounded-none border-0 bg-transparent px-3 py-2 text-[0.90625rem] leading-normal shadow-none"
          />
          <div className="flex flex-col gap-1.75 border-t p-3">
            <p className="text-muted-foreground font-mono text-[0.65625rem] font-medium tracking-[.08em] uppercase">
              {t(KEYS.hello.buttons)}
            </p>
            {buttons.map((button, index) => (
              <HelloButtonRow
                key={rowKeys[index]}
                index={index}
                button={button}
                onChange={(next) => change(index, next)}
                onRemove={buttons.length > 1 ? () => remove(index) : undefined}
              />
            ))}
            {buttons.length < BUILDER_LIMITS.helloButtons ? (
              <button
                type="button"
                className="hover:border-foreground flex min-h-8 items-center gap-1 self-start rounded-sm border-[1.5px] border-dashed px-3 text-[0.8125rem] font-semibold hover:border-solid"
                onClick={add}
                data-testid="builder-hello-add"
              >
                <Plus aria-hidden className="size-3.5" />
                {t(KEYS.hello.add)}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </SectionShell>
  );
}
