import { beforeEach, describe, expect, it } from 'vitest';

import {
  migrateOnboardingProgress,
  ONBOARDING_STEPS,
  useOnboardingStore,
} from './useOnboardingStore.ts';

describe('useOnboardingStore', () => {
  beforeEach(() => {
    useOnboardingStore.getState().reset();
  });

  it('starts on connect with nothing collected', () => {
    const state = useOnboardingStore.getState();
    expect(ONBOARDING_STEPS).toEqual(['connect', 'workspace', 'goal', 'first']);
    expect(state.stepIndex).toBe(0);
    expect(state.data).toEqual({ workspaceName: '', goal: null, connection: null });
    expect(state.landing).toBeNull();
  });

  it('advances and goes back within the four steps', () => {
    const store = useOnboardingStore.getState();
    for (let i = 0; i < 6; i++) store.next();
    expect(useOnboardingStore.getState().stepIndex).toBe(3);
    for (let i = 0; i < 6; i++) store.back();
    expect(useOnboardingStore.getState().stepIndex).toBe(0);
  });

  it('remembers the created workspace and wipes it for another user', () => {
    const store = useOnboardingStore.getState();
    store.claimForUser('usr_a');
    store.setCreatedOrganization({ id: 'org_1', slug: 'nora' });
    store.patch({ goal: 'sell' });
    store.claimForUser('usr_a');
    expect(useOnboardingStore.getState().createdOrganizationSlug).toBe('nora');
    store.claimForUser('usr_b');
    const state = useOnboardingStore.getState();
    expect(state.createdOrganizationId).toBeNull();
    expect(state.data.goal).toBeNull();
    expect(state.forUserId).toBe('usr_b');
  });

  it('never persists the landing', () => {
    useOnboardingStore.getState().setLanding({ kind: 'live' });
    const key = useOnboardingStore.persist.getOptions().name ?? '';
    expect(localStorage.getItem(key)).not.toContain('landing');
  });
});

describe('migrateOnboardingProgress', () => {
  it('restarts the old wizard but keeps its owner and created workspace', () => {
    const migrated = migrateOnboardingProgress(
      {
        stepIndex: 3,
        data: { firstName: 'Ada' },
        forUserId: 'usr_a',
        createdOrganizationId: 'org_1',
        createdOrganizationSlug: 'ada',
      },
      1,
    );
    expect(migrated.stepIndex).toBe(0);
    expect(migrated.data.workspaceName).toBe('');
    expect(migrated.createdOrganizationId).toBe('org_1');
    expect(migrated.forUserId).toBe('usr_a');
  });

  it('drops an unknown goal and a broken connection', () => {
    const migrated = migrateOnboardingProgress(
      { stepIndex: 9, data: { goal: 'nope', connection: { handle: '' } } },
      2,
    );
    expect(migrated.stepIndex).toBe(3);
    expect(migrated.data.goal).toBeNull();
    expect(migrated.data.connection).toBeNull();
  });
});
