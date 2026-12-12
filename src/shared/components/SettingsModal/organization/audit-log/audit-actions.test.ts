import { describe, expect, it } from 'vitest';

import { SETTINGS_KEYS } from '@/shared/components/SettingsModal/settings.constants.ts';

import { auditLook } from './audit-actions.ts';

const A = SETTINGS_KEYS.panels.auditLog.actions;

describe('auditLook', () => {
  it('maps known actions', () => {
    expect(auditLook('app.automation.go_live').title).toBe(A.automationLive);
    expect(auditLook('organization.api_key.create').tone).toBe(3);
  });

  it('falls back by family, then to other', () => {
    expect(auditLook('billing.entitlement_override.set')).toMatchObject({
      tone: 1,
      title: A.other,
    });
    expect(auditLook('queue.pause').title).toBe(A.other);
  });
});
