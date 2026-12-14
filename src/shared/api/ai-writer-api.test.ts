import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { post } }));

import {
  isAiWriterUnavailable,
  suggestAutomationText,
  writeBroadcastMessage,
} from './ai-writer-api.ts';

const refusal = (status: number, reason?: string) =>
  new HttpError('refused', status, '/x', 'POST', reason ? { error: { reason } } : {});

beforeEach(() => {
  post.mockReset();
});

describe('suggestAutomationText', () => {
  it('posts the target, the way to start and the trimmed context', async () => {
    post.mockResolvedValue({ data: { suggestions: ['price', 'info'] } });
    await expect(
      suggestAutomationText({
        target: 'keywords',
        triggerType: 'comment',
        context: `  ${'a'.repeat(600)} `,
      }),
    ).resolves.toEqual(['price', 'info']);
    expect(post).toHaveBeenCalledWith(expect.stringMatching(/\/app\/ai\/suggestions$/), {
      target: 'keywords',
      trigger_type: 'comment',
      context: 'a'.repeat(500),
    });
  });

  it('leaves a blank context out', async () => {
    post.mockResolvedValue({ data: { suggestions: [] } });
    await suggestAutomationText({
      target: 'hello',
      triggerType: 'story_reply',
      context: ' ',
    });
    expect(post.mock.calls[0]?.[1]).toEqual({
      target: 'hello',
      trigger_type: 'story_reply',
    });
  });
});

describe('writeBroadcastMessage', () => {
  it('posts the account, the name and the text so far', async () => {
    post.mockResolvedValue({ data: { text: 'Hey! New drop inside.' } });
    await expect(
      writeBroadcastMessage({
        channelAccountId: 'cha_1',
        broadcastName: 'Spring drop',
        currentText: 'Hey',
      }),
    ).resolves.toBe('Hey! New drop inside.');
    expect(post).toHaveBeenCalledWith(
      expect.stringMatching(/\/app\/ai\/broadcast-message$/),
      { channel_account_id: 'cha_1', broadcast_name: 'Spring drop', current_text: 'Hey' },
    );
  });

  it('sends only the account when there is no name or text', async () => {
    post.mockResolvedValue({ data: { text: 'Hi' } });
    await writeBroadcastMessage({
      channelAccountId: 'cha_1',
      broadcastName: '',
      currentText: '',
    });
    expect(post.mock.calls[0]?.[1]).toEqual({ channel_account_id: 'cha_1' });
  });
});

describe('isAiWriterUnavailable', () => {
  it('reads off, not allowed and personal organization as unavailable', () => {
    expect(isAiWriterUnavailable(refusal(404, 'ai_writer_disabled'))).toBe(true);
    expect(isAiWriterUnavailable(refusal(403))).toBe(true);
    expect(isAiWriterUnavailable(refusal(422, 'team_organization_required'))).toBe(true);
  });

  it('reads every other failure as a failure', () => {
    expect(isAiWriterUnavailable(refusal(404, 'not_found'))).toBe(false);
    expect(isAiWriterUnavailable(refusal(422, 'validation_failed'))).toBe(false);
    expect(isAiWriterUnavailable(refusal(500))).toBe(false);
    expect(isAiWriterUnavailable(new Error('offline'))).toBe(false);
  });
});
