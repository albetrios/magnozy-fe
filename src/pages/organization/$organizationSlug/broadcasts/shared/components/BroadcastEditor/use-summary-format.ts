import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';

import type { SummaryFormat } from './editor-summary.ts';

/** The editor's date and number formatters. */
export function useSummaryFormat(): SummaryFormat {
  const { formatDate, formatNumber } = useLocaleFormat();
  return {
    number: (value) => formatNumber(value),
    dateTime: (at) =>
      formatDate(at, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
  };
}
