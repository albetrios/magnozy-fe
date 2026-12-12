import { describe, expect, it } from 'vitest';

import {
  organizationAutomations,
  organizationForbidden,
  organizationHome,
  organizationPaused,
  organizationPicker,
} from './builders.ts';
import * as barrel from './index.ts';

describe('route builders', () => {
  it('return {to, params} objects consumable by typed Link/navigate', () => {
    expect(organizationPicker()).toEqual({ to: '/workspaces' });
    expect(organizationHome('acme')).toEqual({
      to: '/organization/$organizationSlug',
      params: { organizationSlug: 'acme' },
    });
    expect(organizationAutomations('acme')).toEqual({
      to: '/organization/$organizationSlug/automations',
      params: { organizationSlug: 'acme' },
    });
    expect(organizationPaused('acme')).toEqual({
      to: '/organization/$organizationSlug/paused',
      params: { organizationSlug: 'acme' },
    });
    expect(organizationForbidden('acme')).toEqual({
      to: '/organization/$organizationSlug/forbidden',
      params: { organizationSlug: 'acme' },
    });
  });

  it('keeps the barrel to the organization-level builders — the entry chunk imports it', () => {
    // A section's builders are imported by path (`<section>-builders.ts`): through
    // this barrel they would ride every first paint again.
    expect(Object.keys(barrel).sort()).toEqual([
      'organizationAutomations',
      'organizationForbidden',
      'organizationHome',
      'organizationPaused',
      'organizationPicker',
    ]);
  });
});
