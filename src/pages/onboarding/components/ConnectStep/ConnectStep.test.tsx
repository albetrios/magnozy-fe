import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ConnectFlow } from '@/shared/channel-connect/useConnectFlow/index.ts';

import { ONBOARDING_TEST_IDS as IDS } from '../../onboarding.constants.ts';
import { ConnectStep } from './ConnectStep.tsx';

const { notifyInfo } = vi.hoisted(() => ({ notifyInfo: vi.fn() }));
vi.mock('@/shared/notify/index.ts', () => ({ notify: { info: notifyInfo } }));

function flowOf(overrides: Partial<ConnectFlow> = {}): ConnectFlow {
  return {
    stage: 'intro',
    picked: [],
    chose: false,
    going: false,
    start: vi.fn(),
    ...overrides,
  } as unknown as ConnectFlow;
}

describe('ConnectStep (intro)', () => {
  beforeEach(() => notifyInfo.mockClear());

  it('focuses "Continue to Instagram" and starts the flow on press', () => {
    const flow = flowOf();
    render(<ConnectStep flow={flow} firstName="Nora" onContinue={vi.fn()} />);
    const cta = screen.getByTestId(IDS.connectCta);
    expect(cta).toHaveFocus();
    fireEvent.click(cta);
    expect(flow.start).toHaveBeenCalledTimes(1);
  });

  it('ignores a second press while Meta is being opened', () => {
    const flow = flowOf({ going: true });
    render(<ConnectStep flow={flow} firstName="Nora" onContinue={vi.fn()} />);
    const cta = screen.getByTestId(IDS.connectCta);
    expect(cta).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(cta);
    expect(flow.start).not.toHaveBeenCalled();
    expect(screen.getByTestId(IDS.otherAccount)).toBeDisabled();
  });

  it('toggles "Why do I need this?" and its explanation', () => {
    render(<ConnectStep flow={flowOf()} firstName="Nora" onContinue={vi.fn()} />);
    const why = screen.getByTestId(IDS.why);
    expect(why).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(why);
    expect(why).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(why);
    expect(why).toHaveAttribute('aria-expanded', 'false');
  });

  it('"Use a different account" tells the user, then starts the flow', () => {
    const flow = flowOf();
    render(<ConnectStep flow={flow} firstName="Nora" onContinue={vi.fn()} />);
    fireEvent.click(screen.getByTestId(IDS.otherAccount));
    expect(notifyInfo).toHaveBeenCalledTimes(1);
    expect(flow.start).toHaveBeenCalledTimes(1);
  });
});
