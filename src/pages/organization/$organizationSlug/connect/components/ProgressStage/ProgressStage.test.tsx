import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ProgressStage } from './ProgressStage.tsx';

describe('ProgressStage', () => {
  it('lists the checks', () => {
    render(
      <ProgressStage
        kicker="Back"
        title="Finishing up…"
        testId="connect-stage-grant"
        rows={[{ id: 'a', label: 'Permission received', done: true }]}
      />,
    );
    expect(screen.getByText('Permission received')).toBeInTheDocument();
  });
});
