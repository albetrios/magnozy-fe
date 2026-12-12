import { describe, expect, it } from 'vitest';

import { hasPlanSwitch, settingsEntitlementsSchema } from './useSettingsEntitlements.ts';

describe('settings entitlements', () => {
  it('reads a plan switch only when it is explicitly on', () => {
    const value = settingsEntitlementsSchema.parse({
      features: { feature_switches: { audit_log: true, mark_seen: false } },
      plan: { id: 'pln', name: 'Studio' },
    });
    expect(hasPlanSwitch(value, 'audit_log')).toBe(true);
    expect(hasPlanSwitch(value, 'mark_seen')).toBe(false);
    expect(hasPlanSwitch(value, 'missing')).toBe(false);
    expect(hasPlanSwitch(null, 'audit_log')).toBe(false);
  });
});
