import { describe, expect, it, vi } from 'vitest';

const disabledModulesRef = vi.hoisted(() => ({ value: new Set<string>() }));
vi.mock('@/core/config/env.ts', () => ({
  platformConfig: {
    get disabledModules() {
      return disabledModulesRef.value;
    },
  },
}));

import {
  firstVisibleSettingsSection,
  visibleSettingsNavGroups,
} from './settings-nav-visibility.ts';
import { DEFAULT_SETTINGS } from './settings-sections.ts';

const teamCtx = {
  hasOrganizationContext: true,
  orgType: 'TEAM' as const,
  teamOrganizations: true,
  role: 'user' as const,
  permissions: [
    'organization:read',
    'membership:read',
    'role:read',
    'webhook:read',
    'subscription:manage',
  ] as const,
};

const personalOnlyCtx = {
  hasOrganizationContext: true,
  orgType: 'PERSONAL' as const,
  teamOrganizations: false,
  role: 'user' as const,
  permissions: ['organization:read', 'subscription:manage'] as const,
};

// personal-and-team deployment (teams ARE enabled), but the ACTIVE workspace is
// the user's PERSONAL org — organization settings must still be hidden.
//
// `api-key:read` is in this list deliberately. A personal owner really does hold
// it (magnozy-be grants the whole tenancy set to every owner), and `integrations`
// is gated on exactly that code — so a context without it made the assertion
// below pass for the wrong reason: the item was filtered by permission, never by
// org type. Same for `subscription:manage` and Billing. The team-management
// sections below are filtered by org type alone.
const personalWorkspaceInTeamDeploymentCtx = {
  hasOrganizationContext: true,
  orgType: 'PERSONAL' as const,
  teamOrganizations: true,
  role: 'user' as const,
  permissions: [
    'organization:read',
    'membership:read',
    'role:read',
    'webhook:read',
    'api-key:read',
    'subscription:manage',
  ] as const,
};

describe('visibleSettingsNavGroups', () => {
  beforeEach(() => {
    disabledModulesRef.value = new Set();
  });

  it('includes organization sections for team deployments', () => {
    const groups = visibleSettingsNavGroups(teamCtx);
    const org = groups.find((g) => g.scope === 'organization');
    expect(org?.items.map((i) => i.section)).toContain('members');
  });

  it('keeps only billing and api-keys in the Workspace group in personal-only deployments', () => {
    const groups = visibleSettingsNavGroups(personalOnlyCtx);
    const org = groups.find((g) => g.scope === 'organization');
    expect(org?.items.map((i) => i.section)).toEqual(['billing']);
    expect(groups.some((g) => g.items.some((i) => i.section === 'members'))).toBe(false);
    expect(groups.some((g) => g.items.some((i) => i.section === 'general'))).toBe(false);
  });

  it('hides team-management settings while in a PERSONAL workspace even when teams are enabled (D61)', () => {
    const groups = visibleSettingsNavGroups(personalWorkspaceInTeamDeploymentCtx);
    const org = groups.find((g) => g.scope === 'organization');
    // Only the two ex-"You" sections surface for a personal workspace…
    expect(org?.items.map((i) => i.section)).toEqual(['billing', 'api-keys']);
    // …and the "You" settings remain available.
    expect(groups.some((g) => g.scope === 'account')).toBe(true);
  });

  // API keys moved to the Workspace scope (D22) but stay reachable from a personal
  // workspace (magnozy-be's api-key routes are organization-scope `both` and every
  // owner holds `api-key:*`) — without claiming that workspace has team settings.
  it('offers API keys in a personal workspace, with no team-management section', () => {
    const groups = visibleSettingsNavGroups(personalWorkspaceInTeamDeploymentCtx);
    const sections = groups.flatMap((g) => g.items.map((i) => i.section));
    expect(sections).toContain('api-keys');
    expect(sections).not.toContain('integrations');
    expect(sections).not.toContain('members');
    expect(sections).not.toContain('roles');
  });

  it('withholds API keys from an account without api-key:read', () => {
    const groups = visibleSettingsNavGroups({
      ...personalWorkspaceInTeamDeploymentCtx,
      permissions: ['organization:read'] as const,
    });
    const sections = groups.flatMap((g) => g.items.map((i) => i.section));
    expect(sections).not.toContain('api-keys');
    // With neither billing nor api-keys left, no Workspace group surfaces at all.
    expect(groups.some((g) => g.scope === 'organization')).toBe(false);
  });

  it('hides module-gated sections when L6b disables them', () => {
    disabledModulesRef.value = new Set(['members', 'billing']);
    const groups = visibleSettingsNavGroups(teamCtx);
    const org = groups.find((g) => g.scope === 'organization');
    expect(org?.items.map((i) => i.section)).not.toContain('members');
    expect(org?.items.map((i) => i.section)).not.toContain('billing');
  });
});

describe('firstVisibleSettingsSection', () => {
  it('returns profile when account nav is present', () => {
    expect(
      firstVisibleSettingsSection(visibleSettingsNavGroups(personalOnlyCtx)),
    ).toEqual(DEFAULT_SETTINGS);
  });
});
