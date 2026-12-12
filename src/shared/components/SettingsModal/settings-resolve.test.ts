import { describe, expect, it, vi } from 'vitest';

const disabledModulesRef = vi.hoisted(() => ({ value: new Set<string>() }));
vi.mock('@/core/config/env.ts', () => ({
  platformConfig: {
    get disabledModules() {
      return disabledModulesRef.value;
    },
  },
}));

import type { SettingsResolveContext } from './settings-resolve.ts';
import {
  isSettingsSectionAvailable,
  resolveSettingsSection,
} from './settings-resolve.ts';

const fallback = { scope: 'account', section: 'profile' } as const;

const baseCtx = (
  overrides: Partial<SettingsResolveContext> = {},
): SettingsResolveContext => ({
  hasOrganizationContext: true,
  orgType: 'TEAM',
  teamOrganizations: true,
  role: 'user',
  permissions: ['organization:read', 'membership:read', 'role:read', 'webhook:read'],
  ...overrides,
});

describe('isSettingsSectionAvailable', () => {
  beforeEach(() => {
    disabledModulesRef.value = new Set();
  });

  it('allows account sections for any signed-in user', () => {
    expect(
      isSettingsSectionAvailable(
        { scope: 'account', section: 'profile' },
        baseCtx({ permissions: [] }),
      ),
    ).toBe(true);
  });

  it('requires subscription:manage for workspace billing (D63)', () => {
    expect(
      isSettingsSectionAvailable(
        { scope: 'organization', section: 'billing' },
        baseCtx(),
      ),
    ).toBe(false);
    expect(
      isSettingsSectionAvailable(
        { scope: 'organization', section: 'billing' },
        baseCtx({ permissions: ['subscription:manage'] }),
      ),
    ).toBe(true);
  });

  it('blocks organization sections without org context', () => {
    expect(
      isSettingsSectionAvailable(
        { scope: 'organization', section: 'general' },
        baseCtx({ hasOrganizationContext: false }),
      ),
    ).toBe(false);
  });

  it('blocks the team-management sections for a personal workspace (D61)', () => {
    for (const section of [
      'general',
      'members',
      'roles',
      'audit-log',
      'connected-accounts',
    ] as const) {
      expect(
        isSettingsSectionAvailable(
          { scope: 'organization', section },
          baseCtx({
            orgType: 'PERSONAL',
            permissions: [
              'organization:read',
              'membership:read',
              'role:read',
              'audit-log:read',
              'channel-account:read',
            ],
          }),
        ),
      ).toBe(false);
    }
  });

  // Billing and API keys were "You" sections before D22 moved them to the workspace
  // scope; a personal workspace still has a plan and keys of its own.
  it('keeps billing and api-keys open in a personal workspace, permission permitting', () => {
    const ctx = baseCtx({
      orgType: 'PERSONAL',
      permissions: ['subscription:manage', 'api-key:read'],
    });
    expect(
      isSettingsSectionAvailable({ scope: 'organization', section: 'billing' }, ctx),
    ).toBe(true);
    expect(
      isSettingsSectionAvailable({ scope: 'organization', section: 'api-keys' }, ctx),
    ).toBe(true);
  });

  it('blocks organization sections when team orgs are disabled for the deployment', () => {
    expect(
      isSettingsSectionAvailable(
        { scope: 'organization', section: 'general' },
        baseCtx({ teamOrganizations: false, orgType: undefined }),
      ),
    ).toBe(false);
    expect(
      isSettingsSectionAvailable(
        { scope: 'organization', section: 'api-keys' },
        baseCtx({
          teamOrganizations: false,
          orgType: undefined,
          permissions: ['api-key:read'],
        }),
      ),
    ).toBe(true);
  });

  it('allows team organization sections when permitted', () => {
    expect(
      isSettingsSectionAvailable(
        { scope: 'organization', section: 'members' },
        baseCtx({ orgType: 'TEAM' }),
      ),
    ).toBe(true);
  });

  it('blocks sections when the deployment disables their L6b module', () => {
    disabledModulesRef.value = new Set(['members']);
    expect(
      isSettingsSectionAvailable(
        { scope: 'organization', section: 'members' },
        baseCtx({ orgType: 'TEAM' }),
      ),
    ).toBe(false);
  });
});

describe('resolveSettingsSection', () => {
  it('returns the requested section when available', () => {
    expect(
      resolveSettingsSection(
        { scope: 'account', section: 'security' },
        baseCtx(),
        fallback,
      ),
    ).toEqual({ scope: 'account', section: 'security' });
  });

  it('falls back for unavailable organization deep links', () => {
    expect(
      resolveSettingsSection(
        { scope: 'organization', section: 'members' },
        baseCtx({ orgType: 'PERSONAL' }),
        fallback,
      ),
    ).toEqual(fallback);
  });
});
