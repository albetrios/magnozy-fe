import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { MediaIdField } from './MediaIdField.tsx';

describe('MediaIdField', () => {
  it('takes a number, with spaces around it, and nothing else', async () => {
    const { container } = renderWithProviders(
      <BuilderTestForm>
        <MediaIdField name="targetMediaId" label="Post ID" testId="post-id" />
      </BuilderTestForm>,
    );
    const box = await screen.findByTestId('post-id');
    for (const typed of ['17890001', ' 17890001 ', '   ', '']) {
      fireEvent.change(box, { target: { value: typed } });
      expect(screen.queryByTestId('post-id-error')).not.toBeInTheDocument();
    }
    for (const typed of ['C1abc', '178 90', '١٧٨٩', '17890001?igsh=1']) {
      fireEvent.change(box, { target: { value: typed } });
      expect(await screen.findByTestId('post-id-error')).toBeInTheDocument();
    }
    expect(await axe(container)).toHaveNoViolations();
  });
});
