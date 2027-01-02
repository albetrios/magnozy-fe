import { z } from 'zod';

import type { ApiData } from '@/core/http/api.ts';
import { wireSchema } from '@/core/http/wire-schema.ts';

type ApiPostsRefresh = NonNullable<
  ApiData<'/app/social/instagram/accounts/{channel_account_id}/media/refresh', 'post'>
>;

/**
 * Zod schema for what magnozy-be answers once an account's posts were read from Instagram and
 * saved, checked against the generated API type.
 */
export const postsRefreshWire = wireSchema<ApiPostsRefresh>()(
  z.object({ added_count: z.number() }),
);

/** What one refresh of an account's posts did. */
export interface PostsRefresh {
  /** Posts that were not in the list before. */
  addedCount: number;
}
