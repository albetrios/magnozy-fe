import type { AnyRouter } from '@tanstack/react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Metric } from 'web-vitals';
import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals';

import { captureAnalyticsEvent } from '@/shared/analytics/capture.ts';

import { initPerformanceMonitoring } from './performance.ts';

const { captureMessageMock } = vi.hoisted(() => ({ captureMessageMock: vi.fn() }));

vi.mock('web-vitals', () => ({
  onCLS: vi.fn(),
  onINP: vi.fn(),
  onLCP: vi.fn(),
  onFCP: vi.fn(),
  onTTFB: vi.fn(),
}));
vi.mock('@/shared/analytics/capture.ts', () => ({
  captureAnalyticsEvent: vi.fn(),
}));
vi.mock('@sentry/react', () => ({ captureMessage: captureMessageMock }));

function metric(overrides: Partial<Metric>): Metric {
  return {
    name: 'LCP',
    value: 1200,
    rating: 'good',
    delta: 1200,
    navigationType: 'navigate',
    id: 'v1',
    entries: [],
    ...overrides,
  } as unknown as Metric;
}

const HOME = '/organization/$organizationSlug/automations';
const EDITOR = '/organization/$organizationSlug/automations/$automationId/edit';

/** A router showing `routeId`, at a URL that names a workspace and an automation. */
function routerAt(routeId: string): AnyRouter {
  return {
    state: {
      location: { pathname: '/organization/acme/automations/aut_1/edit' },
      matches: [{ routeId: '__root__' }, { routeId }],
    },
  } as unknown as AnyRouter;
}

/** Report one poor LCP from the page `routeId` and return what Sentry was given. */
async function reportSlowPage(routeId: string) {
  captureMessageMock.mockClear();
  vi.mocked(onLCP).mockClear();
  initPerformanceMonitoring(routerAt(routeId));
  vi.mocked(onLCP).mock.calls[0]?.[0](metric({ value: 5500, rating: 'poor' }));
  await vi.waitFor(() => expect(captureMessageMock).toHaveBeenCalledTimes(1));
  const [message, context] = captureMessageMock.mock.calls[0] as [
    string,
    { fingerprint: string[] },
  ];
  return { message, context };
}

describe('initPerformanceMonitoring', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    // An ordinary browser: nothing about it says a program drives it.
    vi.stubGlobal('navigator', {
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36',
      webdriver: false,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('subscribes to all five web-vitals metrics', () => {
    initPerformanceMonitoring(routerAt(HOME));

    for (const register of [onCLS, onINP, onLCP, onFCP, onTTFB]) {
      expect(register).toHaveBeenCalledTimes(1);
    }
  });

  it('reports each metric to analytics with the full payload', () => {
    initPerformanceMonitoring(routerAt(HOME));
    const report = vi.mocked(onLCP).mock.calls[0]?.[0];

    report?.(metric({ name: 'LCP', value: 987.6, rating: 'good' }));

    expect(captureAnalyticsEvent).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        name: 'LCP',
        value: 987.6,
        rating: 'good',
        navigationType: 'navigate',
      }),
    );
    expect(captureMessageMock).not.toHaveBeenCalled();
  });

  it('escalates poor ratings to Sentry as warnings', async () => {
    initPerformanceMonitoring(routerAt(HOME));
    const report = vi.mocked(onINP).mock.calls[0]?.[0];

    report?.(metric({ name: 'INP', value: 900, rating: 'poor' }));

    await vi.waitFor(() =>
      expect(captureMessageMock).toHaveBeenCalledWith(
        `Poor Web Vital: INP on ${HOME}`,
        expect.objectContaining({
          level: 'warning',
          tags: { webVital: 'INP', rating: 'poor', page: HOME },
          extra: { value: 900 },
        }),
      ),
    );
  });

  it('gives two slow pages two issues, named by their route pattern', async () => {
    const home = await reportSlowPage(HOME);
    const editor = await reportSlowPage(EDITOR);
    const homeAgain = await reportSlowPage(HOME);

    expect(home.context.fingerprint).toEqual(['poor-web-vital', 'LCP', HOME]);
    expect(editor.context.fingerprint).toEqual(['poor-web-vital', 'LCP', EDITOR]);
    expect(homeAgain.context.fingerprint).toEqual(home.context.fingerprint);
    // Never the URL: it names the workspace and the automation.
    expect(JSON.stringify([home, editor])).not.toMatch(/acme|aut_1/);
  });

  it('reports nothing to Sentry about a scanner, and still counts its reading', async () => {
    vi.stubGlobal('navigator', {
      userAgent: 'HeadlessChrome/148.0.0.0',
      webdriver: true,
    });
    initPerformanceMonitoring(routerAt(HOME));

    vi.mocked(onLCP).mock.calls[0]?.[0](metric({ value: 5500, rating: 'poor' }));
    // The report's own import settles in a later task.
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(captureMessageMock).not.toHaveBeenCalled();
    expect(captureAnalyticsEvent).toHaveBeenCalledTimes(1);
  });
});
