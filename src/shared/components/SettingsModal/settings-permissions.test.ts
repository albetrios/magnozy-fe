import { describe, expect, it, vi } from 'vitest';

const disabledModulesRef = vi.hoisted(() => ({ value: new Set<string>() }));
vi.mock('@/core/config/env.ts', () => ({
  platformConfig: {
    get disabledModules() {
      return disabledModulesRef.value;
    },
  },
}));

import type { AccessContext } from '@/core/rbac/policies.ts';

import { canViewSettingsSection } from './settings-permissions.ts';

const member = (permissions: AccessContext['permissions']): AccessContext => ({
  role: 'user',
  permissions,
});

describe('canViewSettingsSection', () => {
  beforeEach(() => {
    disabledModulesRef.value = new Set();
  });

  it('account sections only need a signed-in user', () => {
    expect(
      canViewSettingsSection({ scope: 'account', section: 'profile' }, member([])),
    ).toBe(true);
    expect(
      canViewSettingsSection({ scope: 'account', section: 'sessions' }, member([])),
    ).toBe(true);
  });

  // Billing moved to the workspace scope (D22) and is owners and admins only — the
  // `subscription:manage` code `canBill` stands on (D63, D68). Reading the workspace is
  // not enough.
  it('workspace billing requires subscription:manage, not organization:read', () => {
    expect(
      canViewSettingsSection(
        { scope: 'organization', section: 'billing' },
        member(['organization:read']),
      ),
    ).toBe(false);
    expect(
      canViewSettingsSection(
        { scope: 'organization', section: 'billing' },
        member(['subscription:manage']),
      ),
    ).toBe(true);
  });

  it('organization sections require their permission', () => {
    expect(
      canViewSettingsSection(
        { scope: 'organization', section: 'members' },
        member(['membership:read']),
      ),
    ).toBe(true);
    expect(
      canViewSettingsSection({ scope: 'organization', section: 'members' }, member([])),
    ).toBe(false);
  });

  it('api-keys is reachable via api-key:read, and not via webhook:read', () => {
    // Regression: the old Integrations section was gated on `webhook:read`, so the
    // whole section (incl. API-key management the user IS entitled to) was unreachable
    // for everyone — magnozy-be granted that code to no role at all. The section is now
    // the workspace's `api-keys` (D22); its gate stays on `api-key:read`, because
    // holding one of the two codes is not holding the other. Webhooks ride below it
    // on their own check (D16, INTEGRATIONS_WEBHOOKS_CHECK).
    expect(
      canViewSettingsSection(
        { scope: 'organization', section: 'api-keys' },
        member(['api-key:read']),
      ),
    ).toBe(true);
    expect(
      canViewSettingsSection(
        { scope: 'organization', section: 'api-keys' },
        member(['webhook:read']),
      ),
    ).toBe(false);
  });

  it('gates the new workspace sections on the code magnozy-be reads them with', () => {
    expect(
      canViewSettingsSection(
        { scope: 'organization', section: 'audit-log' },
        member(['audit-log:read']),
      ),
    ).toBe(true);
    expect(
      canViewSettingsSection({ scope: 'organization', section: 'audit-log' }, member([])),
    ).toBe(false);
    expect(
      canViewSettingsSection(
        { scope: 'organization', section: 'connected-accounts' },
        member(['channel-account:read']),
      ),
    ).toBe(true);
    expect(
      canViewSettingsSection(
        { scope: 'organization', section: 'connected-accounts' },
        member([]),
      ),
    ).toBe(false);
  });

  it('account sections need no permission, appearance included', () => {
    expect(
      canViewSettingsSection({ scope: 'account', section: 'appearance' }, member([])),
    ).toBe(true);
  });

  it('super_admin is still governed by organization permissions', () => {
    expect(
      canViewSettingsSection(
        { scope: 'organization', section: 'roles' },
        { role: 'super_admin', permissions: [] },
      ),
    ).toBe(false);
  });

  it('denies sections whose L6b module is disabled for the deployment', () => {
    disabledModulesRef.value = new Set(['billing', 'members']);
    expect(
      canViewSettingsSection(
        { scope: 'organization', section: 'billing' },
        member(['subscription:manage']),
      ),
    ).toBe(false);
    expect(
      canViewSettingsSection(
        { scope: 'organization', section: 'members' },
        member(['membership:read']),
      ),
    ).toBe(false);
    expect(
      canViewSettingsSection(
        { scope: 'organization', section: 'roles' },
        member(['role:read']),
      ),
    ).toBe(true);
  });
});
