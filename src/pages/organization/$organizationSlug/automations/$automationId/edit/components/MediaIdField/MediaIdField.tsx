import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Input } from '@/shared/components/ui/input.tsx';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import type { BuilderValues } from '../../edit.contracts.ts';
import { mediaIdOf } from '../../edit.validation.ts';
import { Field } from '../Field/index.ts';

/** What each box says when it holds something other than an ID (the footer's words too). */
const ISSUE = { targetMediaId: 'postId', targetStoryId: 'storyId' } as const;

/** Props for the box a post's or story's ID is pasted into: its form value, words and test id. */
export interface MediaIdFieldProps {
  name: keyof typeof ISSUE;
  label: string;
  help?: string;
  /** Test id on the box; its error line adds `-error`. */
  testId: string;
}

/**
 * The box for a post's or story's ID: spaces around it are dropped, and anything that is not a
 * number ID (a link) says so under the box while it is there (#20). No route finds a post from
 * its link, so the message says what to paste.
 */
export function MediaIdField({ name, label, help, testId }: MediaIdFieldProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { control, register } = useFormContext<BuilderValues>();
  const typed = useWatch({ control, name });
  const isWrong = typed.trim() !== '' && mediaIdOf(typed) === '';
  return (
    <Field
      label={label}
      help={help}
      error={isWrong ? t(KEYS.issue(ISSUE[name])) : undefined}
      errorTestId={`${testId}-error`}
    >
      {(id, errorId) => (
        <Input
          id={id}
          {...register(name, { setValueAs: (value: string) => value.trim() })}
          inputMode="numeric"
          aria-invalid={isWrong || undefined}
          aria-describedby={errorId}
          data-testid={testId}
        />
      )}
    </Field>
  );
}
