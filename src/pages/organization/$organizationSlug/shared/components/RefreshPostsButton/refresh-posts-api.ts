import { api } from '@/core/http/api.ts';

import { type PostsRefresh, postsRefreshWire } from './refresh-posts.contracts.ts';

/**
 * Reads the account's posts from Instagram now and saves them
 * (`POST …/instagram/accounts/{channel_account_id}/media/refresh`): the newest ones, or — with
 * `mediaIds` (at most 50) — only those of the named posts that are not saved or whose picture
 * links ended. Every other read of posts answers from what is saved.
 */
export async function refreshPosts(
  channelAccountId: string,
  mediaIds?: readonly string[],
): Promise<PostsRefresh> {
  const response = await api.post(
    '/app/social/instagram/accounts/{channel_account_id}/media/refresh',
    {
      params: { channel_account_id: channelAccountId },
      body: mediaIds ? { instagram_media_ids: [...mediaIds] } : {},
    },
  );
  return { addedCount: postsRefreshWire.parse(response.data).added_count };
}
