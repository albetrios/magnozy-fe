import { describe, expect, it } from 'vitest';

import automationsEnglish from '@/locales/en/automations.json';

import { lockSecondsLeft } from './useAutomationStatusActions.ts';

describe('lockSecondsLeft', () => {
  it('is 0 with no lock', () => {
    expect(lockSecondsLeft(undefined, 5_000)).toBe(0);
  });

  it('rounds the remaining time up to whole seconds', () => {
    expect(lockSecondsLeft(1_000, 1_500)).toBe(10);
    expect(lockSecondsLeft(1_000, 10_100)).toBe(1);
  });

  it('frees the automation after 10 seconds', () => {
    expect(lockSecondsLeft(1_000, 11_000)).toBe(0);
  });
});

describe('pause "keep" copy (#48)', () => {
  // The server holds a paused automation's waiting messages until it is live again
  // (magnozy-be fix-lane-three-and-five-edge-cases R7): the copy must not promise they still go out.
  it('says follow-ups on the way wait and go out once the automation is on again', () => {
    expect(automationsEnglish.toast.pausedKeep).toMatch(
      /wait and go out when it’s on again/,
    );
    expect(automationsEnglish.toast.pausedKeep).not.toMatch(/still go out/);
    expect(automationsEnglish.confirm.pause.keep).toMatch(
      /wait and go out when it’s on again/,
    );
  });
});
