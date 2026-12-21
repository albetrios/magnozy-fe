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

  it.each([
    [{ used: 3, resets_on: '2027-02-28', starts_on: '2027-02-14' }, '2027-02-14'],
    [{ used: 3, resets_on: '2027-02-28' }, undefined],
  ])(
    "reads the DMs count's first day when magnozy-be sends it (#23)",
    (directMessages, startsOn) => {
      const value = settingsEntitlementsSchema.parse({
        features: null,
        limits: { direct_messages: directMessages },
        plan: { id: 'pln', name: 'Creator' },
      });
      expect(value.limits?.direct_messages?.starts_on).toBe(startsOn);
    },
  );
});
