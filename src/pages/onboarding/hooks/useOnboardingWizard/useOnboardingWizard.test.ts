import { describe, expect, it } from 'vitest';

import type { MeContext, OrganizationSummary } from '@/shared/tenancy/me-context.ts';

import { asList, firstNameOf, joinedWorkspaceOf } from './useOnboardingWizard.ts';

const team = (id: string, status = 'ACTIVE') =>
  ({ id, slug: id, name: id, type: 'TEAM', status }) as unknown as OrganizationSummary;

describe('useOnboardingWizard helpers', () => {
  it('finds the one active team an invitee joined, unless the wizard created one', () => {
    expect(joinedWorkspaceOf([team('a')], null)?.id).toBe('a');
    expect(joinedWorkspaceOf([team('a'), team('b')], null)).toBeNull();
    expect(joinedWorkspaceOf([team('a', 'SUSPENDED')], null)).toBeNull();
    expect(joinedWorkspaceOf([team('a')], 'created')).toBeNull();
  });

  it('greets by first name, else the email local part', () => {
    const ctx = (firstName: string | null) =>
      ({ user: { firstName, email: 'nora@example.com' } }) as unknown as MeContext;
    expect(firstNameOf(ctx('Nora'))).toBe('Nora');
    expect(firstNameOf(ctx('  '))).toBe('nora');
    expect(firstNameOf(undefined)).toBe('');
  });

  it('reads a translated list as strings', () => {
    expect(asList(['a', 1, 'b'])).toEqual(['a', 'b']);
    expect(asList('key')).toEqual([]);
  });
});
