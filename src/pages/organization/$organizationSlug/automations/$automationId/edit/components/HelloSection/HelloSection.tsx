import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/components/ui/button.tsx';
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
import { Field } from '../Field/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';
import { HelloButtonRow } from './HelloButtonRow.tsx';

/**
 * "Say hello first": the opening message and up to 3 buttons. A button either sends the next
 * step or opens a link (https only, D36); at least one must send the next step.
 */
export function HelloSection({ onHover }: { onHover?: SectionHover }) {
  const { t } = useTranslation(BUILDER_NS);
  const { register } = useFormContext<BuilderValues>();
  const [on, setOn] = useBuilderField('helloOn');
  const [buttons, setButtons] = useBuilderField('helloButtons');

  const change = (index: number, next: HelloButton) =>
    setButtons(buttons.map((button, at) => (at === index ? next : button)));
  const remove = (index: number) => setButtons(buttons.filter((_, at) => at !== index));
  const add = () => setButtons([...buttons, { title: '', action: 'link', url: '' }]);

  const toggle = (
    <Switch
      checked={on}
      onCheckedChange={setOn}
      aria-label={t(KEYS.hello.switchAria)}
      data-testid="builder-hello-switch"
      className="data-[state=checked]:bg-success"
    />
  );
  return (
    <SectionShell
      step="hello"
      title={t(KEYS.hello.title)}
      action={toggle}
      onHover={onHover}
    >
      {on ? (
        <>
          <Field label={t(KEYS.hello.message)}>
            {(id) => (
              <Textarea
                id={id}
                {...register('helloText')}
                maxLength={BUILDER_LIMITS.buttonText}
                placeholder={t(KEYS.hello.placeholder)}
                data-testid="builder-hello-text"
              />
            )}
          </Field>
          <p className="text-[0.8125rem] font-semibold">{t(KEYS.hello.buttons)}</p>
          {buttons.map((button, index) => (
            <HelloButtonRow
              // biome-ignore lint/suspicious/noArrayIndexKey: buttons carry no id; order is the identity
              key={index}
              index={index}
              button={button}
              onChange={(next) => change(index, next)}
              onRemove={buttons.length > 1 ? () => remove(index) : undefined}
            />
          ))}
          {buttons.length < BUILDER_LIMITS.helloButtons ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="self-start"
              onClick={add}
              data-testid="builder-hello-add"
            >
              <Plus aria-hidden />
              {t(KEYS.hello.add)}
            </Button>
          ) : null}
        </>
      ) : null}
    </SectionShell>
  );
}
