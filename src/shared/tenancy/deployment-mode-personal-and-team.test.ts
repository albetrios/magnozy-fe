import { describe, expect, it } from 'vitest';

import { joinedWorkspaceOf } from '@/pages/onboarding/hooks/useOnboardingWizard/useOnboardingWizard.ts';

import { DEFAULT_DEPLOYMENT_FLAGS, resolveDeploymentMode } from './deployment-mode.ts';
import type { MeContext } from './me-context.ts';
import { resolveRootTarget } from './organization-resolver.ts';

const BOTH = DEFAULT_DEPLOYMENT_FLAGS;

function meCtx(
  overrides: Partial<MeContext> & Pick<MeContext, 'activeOrganization'>,
  onboardingCompleted = true,
): MeContext {
  return {
    user: {
      id: 'usr_1',
      email: 'a@b.test',
      isEmailVerified: true,
      isMfaEnabled: false,
      firstName: 'A',
      lastName: null,
      avatarUrl: null,
      status: 'ACTIVE',
      onboardingCompleted,
      createdAt: 't',
      updatedAt: 't',
    },
    // A member landing on a team dashboard can read the org (realistic default).
    myPermissions: ['organization:read'],
    globalRole: null,
    organizations: [],
    deploymentFlags: BOTH,
    personalOrganizationId: 'org_personal',
    ...overrides,
  };
}

describe('deployment-mode — personal-and-team', () => {
  it('resolves dual mode (default flags)', () => {
    expect(resolveDeploymentMode(BOTH)).toBe('personal-and-team');
  });

  it('routes a fresh (not-onboarded) user to /onboarding despite the auto-provisioned personal org', () => {
    expect(
      resolveRootTarget(
        meCtx(
          {
            activeOrganization: {
              id: 'org_p',
              name: 'Personal',
              slug: null,
              type: 'PERSONAL',
              status: 'ACTIVE',
              logoUrl: null,
              createdAt: 't',
              updatedAt: 't',
            },
          },
          false,
        ),
      ),
    ).toEqual({ to: '/onboarding' });
  });

  it('routes a personal active org to the picker and a team active org to its home', () => {
    expect(
      resolveRootTarget(
        meCtx({
          activeOrganization: {
            id: 'org_p',
            name: 'Personal',
            slug: null,
            type: 'PERSONAL',
            status: 'ACTIVE',
            logoUrl: null,
            createdAt: 't',
            updatedAt: 't',
          },
        }),
      ),
    ).toEqual({ to: '/workspaces' });

    expect(
      resolveRootTarget(
        meCtx({
          activeOrganization: {
            id: 'org_t',
            name: 'Acme',
            slug: 'acme',
            type: 'TEAM',
            status: 'ACTIVE',
            logoUrl: null,
            createdAt: 't',
            updatedAt: 't',
          },
        }),
      ),
    ).toEqual({
      to: '/organization/$organizationSlug',
      params: { organizationSlug: 'acme' },
    });
  });

  // L18: magnozy-be connects Instagram for the active TEAM only, so onboarding no longer
  // skips the workspace for a personal-only user: it creates (then activates) a team.
  it('gives a personal-only user a new team workspace, and an invitee the team they joined', () => {
    // The caller's ORGANIZATIONS come from `GET /users/me/organizations`, not me/context.
    const personalOnly = [
      { id: 'org_p', slug: null, name: 'Personal', type: 'PERSONAL', status: 'ACTIVE' },
    ] as unknown as Parameters<typeof joinedWorkspaceOf>[0];
    expect(resolveDeploymentMode(BOTH)).toBe('personal-and-team');
    // No team to run in: the wizard creates one (ensureWorkspace → createOrganization).
    expect(joinedWorkspaceOf(personalOnly, null)).toBeNull();

    const invitee = [
      ...personalOnly,
      { id: 'org_t', slug: 'acme', name: 'Acme', type: 'TEAM', status: 'ACTIVE' },
    ] as unknown as Parameters<typeof joinedWorkspaceOf>[0];
    // The personal workspace never stands in for the team the invitee joined.
    expect(joinedWorkspaceOf(invitee, null)?.id).toBe('org_t');
  });
});
