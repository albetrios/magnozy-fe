import { act, fireEvent, render, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import {
  dismissAppSplash,
  markAppContentSettled,
  SPLASH_FRAMES_MS,
} from '@/lib/app-splash.ts';
import { PRODUCT_NAME } from '@/lib/product-identity.ts';

import {
  SPLASH_SLOW_AT_MS,
  SPLASH_TEST_IDS,
  SPLASH_TIMEOUT_AT_MS,
} from './app-splash.constants.ts';
import { AppSplashSlot } from './AppSplashSlot.tsx';

function mountSplash() {
  const splash = document.createElement('div');
  splash.id = 'app-splash';
  const slot = document.createElement('div');
  slot.className = 'app-splash-slot';
  splash.append(slot);
  document.body.prepend(splash);
  return slot;
}

function setOnline(online: boolean) {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);
}

function renderSlot(props: { offlineAtMount?: boolean; greets?: boolean }) {
  return render(
    <AppSplashSlot
      offlineAtMount={props.offlineAtMount ?? false}
      greets={props.greets ?? true}
    />,
  );
}

describe('AppSplashSlot', () => {
  let slot: HTMLElement;

  beforeEach(() => {
    vi.useFakeTimers();
    setOnline(true);
    slot = mountSplash();
  });

  afterEach(() => {
    document.getElementById('app-splash')?.remove();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('first load of the org layout, online', () => {
    it('says what it is getting ready, inside the splash', () => {
      renderSlot({});
      expect(within(slot).getByTestId(SPLASH_TEST_IDS.title)).toHaveTextContent(
        'Getting your automations ready…',
      );
      expect(slot).toHaveTextContent('This usually takes a second.');
    });

    it('adds the slow line after 8 s (D45)', () => {
      renderSlot({});
      act(() => {
        vi.advanceTimersByTime(SPLASH_SLOW_AT_MS);
      });
      expect(within(slot).getByTestId(SPLASH_TEST_IDS.slow)).toHaveTextContent(
        'Still working… this is taking longer than usual.',
      );
    });

    it('turns to the error notice with Reload after 15 s (D45)', () => {
      renderSlot({});
      act(() => {
        vi.advanceTimersByTime(SPLASH_TIMEOUT_AT_MS);
      });
      const notice = within(slot).getByTestId(SPLASH_TEST_IDS.timeout);
      expect(notice).toHaveAttribute('role', 'alert');
      expect(within(notice).getByRole('button', { name: 'Reload' })).toBeInTheDocument();
      expect(
        within(slot).queryByTestId(SPLASH_TEST_IDS.progress),
      ).not.toBeInTheDocument();
    });

    it('starts its animations at the instant its delay was measured', () => {
      const animations = [
        { startTime: null },
        { startTime: null },
      ] as unknown as Animation[];
      const getAnimations = vi.fn(() => animations);
      Object.defineProperty(HTMLElement.prototype, 'getAnimations', {
        configurable: true,
        value: getAnimations,
      });
      try {
        vi.advanceTimersByTime(700);
        renderSlot({});
        expect(animations.map((animation) => animation.startTime)).toEqual([700, 700]);
        expect(getAnimations).toHaveBeenCalledWith({ subtree: true });
      } finally {
        Reflect.deleteProperty(HTMLElement.prototype, 'getAnimations');
      }
    });

    it('rises on the 1,050ms beat of the splash’s own clock', () => {
      vi.advanceTimersByTime(800);
      renderSlot({});
      expect(within(slot).getByTestId(SPLASH_TEST_IDS.block)).toHaveStyle({
        '--app-splash-block-delay': '250ms',
      });
    });

    it('has no accessibility violations', async () => {
      vi.useRealTimers();
      renderSlot({});
      expect(await axe(document.getElementById('app-splash')!)).toHaveNoViolations();
    });
  });

  it('says nothing on a boot outside the org layout until it times out', () => {
    renderSlot({ greets: false });
    expect(slot).toBeEmptyDOMElement();
    act(() => {
      vi.advanceTimersByTime(SPLASH_TIMEOUT_AT_MS);
    });
    expect(within(slot).getByTestId(SPLASH_TEST_IDS.timeout)).toBeInTheDocument();
  });

  it('renders nothing once the splash is gone', () => {
    document.getElementById('app-splash')?.remove();
    const { container } = renderSlot({});
    expect(container).toBeEmptyDOMElement();
  });

  describe('offline at mount', () => {
    const realLocation = window.location;
    let reload: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      setOnline(false);
      reload = vi.fn();
      Object.defineProperty(window, 'location', {
        configurable: true,
        value: { ...realLocation, reload },
      });
    });

    afterEach(() => {
      Object.defineProperty(window, 'location', {
        configurable: true,
        value: realLocation,
      });
    });

    it('shows the notice and Retry instead of the copy', () => {
      renderSlot({ offlineAtMount: true });
      const notice = within(slot).getByRole('alert');
      expect(notice).toHaveTextContent(
        `Can’t reach ${PRODUCT_NAME} · check the internet connection`,
      );
      expect(within(notice).getByRole('button', { name: 'Retry' })).toBeInTheDocument();
      expect(
        within(slot).queryByTestId(SPLASH_TEST_IDS.progress),
      ).not.toBeInTheDocument();
    });

    it('Retry reloads the page — the only way out', () => {
      renderSlot({ offlineAtMount: true });
      fireEvent.click(within(slot).getByTestId(SPLASH_TEST_IDS.retry));
      expect(reload).toHaveBeenCalledOnce();
    });

    it('holds the splash: no exit, not even past the 8s hand-off', () => {
      renderSlot({ offlineAtMount: true });
      dismissAppSplash();
      markAppContentSettled();
      act(() => {
        vi.advanceTimersByTime(60_000);
      });
      expect(document.getElementById('app-splash')).not.toBeNull();
      expect(document.getElementById('app-splash')).not.toHaveClass('app-splash-exiting');
    });

    it('keeps the notice when the connection returns — only Retry lifts the hold', () => {
      renderSlot({ offlineAtMount: true });
      setOnline(true);
      act(() => {
        window.dispatchEvent(new Event('online'));
      });
      expect(within(slot).getByRole('alert')).toBeInTheDocument();
    });
  });

  describe('online at mount, offline later', () => {
    it('shows the notice when the connection drops, without holding the exit', () => {
      renderSlot({});
      setOnline(false);
      act(() => {
        window.dispatchEvent(new Event('offline'));
      });
      expect(within(slot).getByRole('alert')).toBeInTheDocument();

      dismissAppSplash();
      markAppContentSettled();
      // Just past the floor: fading, and not yet removed (exit + 520ms).
      act(() => {
        vi.advanceTimersByTime(SPLASH_FRAMES_MS + 100);
      });
      expect(document.getElementById('app-splash')).toHaveClass('app-splash-exiting');
    });
  });
});
