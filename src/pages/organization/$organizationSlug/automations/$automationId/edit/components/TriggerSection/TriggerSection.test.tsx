import { fireEvent, screen } from '@testing-library/react';
import { useFormContext, useWatch } from 'react-hook-form';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { BuilderValues } from '../../edit.contracts.ts';
import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { TriggerSection } from './TriggerSection.tsx';

/** Shows the form's start-bound values and name, so a test reads what Save would send. */
function Saved() {
  const { control } = useFormContext<BuilderValues>();
  const values = useWatch({ control }) as BuilderValues;
  return (
    <output data-testid="start-values">
      {JSON.stringify({
        triggerType: values.triggerType,
        name: values.name,
        targetScope: values.targetScope,
        targetStoryId: values.targetStoryId,
        keywords: values.keywords,
        refCode: values.refCode,
        helloOn: values.helloOn,
        messages: values.messages.length,
      })}
    </output>
  );
}

describe('TriggerSection', () => {
  it('opens the start picker in switch mode', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <TriggerSection handle="nora" />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-trigger-change'));
    expect(await screen.findByTestId('new-automation-sheet')).toBeInTheDocument();
  });

  it('clears what the new start cannot use on Change, keeping the name, the messages and the hello (#48)', async () => {
    renderWithProviders(
      <BuilderTestForm
        values={testValues('story_reply', {
          name: 'Sale story',
          targetScope: 'specific',
          targetStoryId: '1789',
          keywords: ['sale'],
          // Off, while the new start's own seed has it on: Change leaves it as it is (#35's).
          helloOn: false,
        })}
      >
        <TriggerSection handle="nora" />
        <Saved />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByTestId('builder-trigger-change'));
    fireEvent.click(await screen.findByTestId('new-automation-row-story_mention'));
    expect(JSON.parse(screen.getByTestId('start-values').textContent ?? '')).toEqual({
      triggerType: 'story_mention',
      name: 'Sale story',
      targetScope: 'any',
      targetStoryId: '',
      keywords: [],
      refCode: '',
      helloOn: false,
      messages: 1,
    });
  });
});
