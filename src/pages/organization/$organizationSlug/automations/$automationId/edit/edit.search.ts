import { queryOf } from '@/lib/routes/search-params.ts';

/** Search params of `…/$automationId/edit`. */
export interface EditSearch {
  /** The picker row a fresh draft (`new`) starts from. */
  start?: string;
  /** Opened right after Duplicate (`copy=1`): closing it untouched asks "Keep this copy?". */
  copy?: true;
}

export function validateEditSearch(search: Record<string, unknown>): EditSearch {
  return {
    start: queryOf(search.start, 40),
    copy:
      search.copy === true || search.copy === '1' || search.copy === 1 ? true : undefined,
  };
}
