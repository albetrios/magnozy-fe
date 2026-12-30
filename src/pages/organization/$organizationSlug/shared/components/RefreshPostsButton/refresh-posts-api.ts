import { api } from '@/core/http/api.ts';

/** What one refresh of an account's posts did. */
export interface PostsRefresh {
  /** Posts that were not in the list before. */
  addedCount: number;
}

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
  const { data } = await api.post(
    '/app/social/instagram/accounts/{channel_account_id}/media/refresh',
    {
      params: { channel_account_id: channelAccountId },
      body: mediaIds ? { instagram_media_ids: [...mediaIds] } : {},
    },
  );
  return { addedCount: data?.added_count ?? 0 };
}
