import type { AnyRouter } from '@tanstack/react-router';
import type { Metric } from 'web-vitals';
import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals';

import { platformConfig } from '@/core/config/env.ts';
import { isAutomatedVisit } from '@/lib/automated-visit.ts';
import { ANALYTICS_EVENTS } from '@/shared/analytics/analytics.constants.ts';
import { captureAnalyticsEvent } from '@/shared/analytics/capture.ts';

/**
 * The open page as its route pattern (`/organization/$organizationSlug/automations`) — never the
 * URL, which names a workspace or a record.
 */
function pagePatternOf(router: AnyRouter): string {
  return router.state.matches.at(-1)?.routeId ?? 'unknown';
}

/**
 * Tell Sentry about a poor reading, as one issue per metric and page.
 *
 * @remarks
 * - **Why a fingerprint:** every report has this function's own stack, so Sentry put all slow
 *   pages of the app into one issue (MAGNOZY-FE-A) and a page that got slow stayed invisible in it.
 *   The value travels beside the message, not in it: the issue's name must hold for every report.
 * - A known scanner or crawler reports nothing ({@link isAutomatedVisit}): its loads say nothing
 *   about what people wait for.
 */
function reportPoorMetric(metric: Metric, router: AnyRouter): void {
  if (isAutomatedVisit()) return;
  const page = pagePatternOf(router);
  import('@sentry/react')
    .then((Sentry) => {
      Sentry.captureMessage(`Poor Web Vital: ${metric.name} on ${page}`, {
        level: 'warning',
        fingerprint: ['poor-web-vital', metric.name, page],
        tags: { webVital: metric.name, rating: metric.rating, page },
        extra: { value: metric.value },
      });
    })
    .catch(() => {
      /* noop */
    });
}

/**
 * Report Web Vitals metrics to analytics/observability.
 *
 * Uses INP (Interaction to Next Paint) — the replacement for FID
 * as of March 2024 Core Web Vitals update.
 *
 * Sends metrics to:
 * - Console (dev only)
 * - PostHog (`web_vital` custom event)
 * - Sentry (warning on poor ratings, one issue per metric and page)
 *
 * @param router - Names the page a poor reading belongs to: the one open when the browser reports it.
 */
export function initPerformanceMonitoring(router: AnyRouter): void {
  const reportMetric = (metric: Metric) => {
    if (platformConfig.debugLogging) {
      console.info(
        `[Web Vitals] ${metric.name}:`,
        metric.value.toFixed(2),
        metric.rating,
      );
    }

    captureAnalyticsEvent(ANALYTICS_EVENTS.webVital, {
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
      delta: metric.delta,
      navigationType: metric.navigationType,
    });

    if (metric.rating === 'poor') reportPoorMetric(metric, router);
  };

  onCLS(reportMetric);
  onINP(reportMetric);
  onLCP(reportMetric);
  onFCP(reportMetric);
  onTTFB(reportMetric);
}
