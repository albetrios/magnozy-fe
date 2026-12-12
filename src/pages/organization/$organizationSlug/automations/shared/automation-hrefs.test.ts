import { describe, expect, it } from 'vitest';

import { automationHrefs } from './automation-hrefs.ts';

describe('automationHrefs', () => {
  it('builds the family addresses', () => {
    expect(automationHrefs.edit('/organization/acme', 'aut_1')).toBe(
      '/organization/acme/automations/aut_1/edit',
    );
    expect(automationHrefs.edit('/organization/acme', 'aut_1', { copy: true })).toBe(
      '/organization/acme/automations/aut_1/edit?copy=1',
    );
    expect(automationHrefs.draft('/organization/acme', 'recipe-link')).toBe(
      '/organization/acme/automations/new/edit?start=recipe-link',
    );
  });
});
