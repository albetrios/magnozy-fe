import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Component as OrganizationShell } from './OrganizationShell.tsx';

vi.mock('@/pages/organization/$organizationSlug/organization-slug.route.tsx', () => ({
  Component: () => <main data-testid="organization-layout">pages</main>,
}));

describe('OrganizationShell', () => {
  it('mounts the org shell’s layout', () => {
    render(<OrganizationShell />);
    expect(screen.getByTestId('organization-layout')).toBeInTheDocument();
  });
});
