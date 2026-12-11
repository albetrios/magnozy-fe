import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import {
  CountBadge,
  PersonAvatar,
  personFullName,
  personInitials,
  TonePill,
} from './index.ts';

/** A list row built only from the shared cells, as a settings list draws one. */
function MemberRow() {
  return (
    <ul aria-label="Members">
      <li className="flex items-center gap-3">
        <PersonAvatar initials={personInitials('Riya Shah')} tone="sky" />
        <span>Riya Shah</span>
        <TonePill tone="mint" dot>
          Active
        </TonePill>
        <CountBadge count={3} />
      </li>
    </ul>
  );
}

describe('Cells', () => {
  it('composes into one row through the group barrel', () => {
    render(<MemberRow />);
    const row = screen.getByRole('listitem');
    expect(row).toHaveTextContent('Riya Shah');
    expect(row).toHaveTextContent('Active');
    expect(row).toHaveTextContent('3');
  });

  it('re-exports the person-name helpers', () => {
    expect(typeof personFullName).toBe('function');
  });

  it('has no axe violations as a composed row', async () => {
    const { container } = render(<MemberRow />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
