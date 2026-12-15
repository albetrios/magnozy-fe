import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import { apiErrorReasonOf, isHttpError } from '@/shared/errors/HttpError.ts';

import {
  AI_WRITER_BROADCAST_NAME_MAX_LENGTH,
  AI_WRITER_BROADCAST_TEXT_MAX_LENGTH,
  AI_WRITER_CONTEXT_MAX_LENGTH,
  aiBroadcastMessageWire,
  aiSuggestionsWire,
  type AiWriterTarget,
} from './ai-writer-contracts.ts';

const AI_API = `${API_BASE_PATH}/app/ai`;

/** magnozy-be's 404 reason while the AI writer is off (`AI_WRITER_PROVIDER=off`). */
const AI_WRITER_DISABLED = 'ai_writer_disabled';

/** magnozy-be's 422 reason for a team-only write on a personal organization. */
const TEAM_ORGANIZATION_REQUIRED = 'team_organization_required';

/** `text` cut to `max` characters, or `undefined` when blank (the routes take no empty field). */
function optionalText(text: string | undefined, max: number): string | undefined {
  const trimmed = text?.trim() ?? '';
  return trimmed ? trimmed.slice(0, max) : undefined;
}

/**
 * Whether a failed AI call means the AI writer is not there for this person — off
 * (`404 ai_writer_disabled`), not allowed for their role (`403`), or a personal organization
 * (`422 team_organization_required`). The screens then hide the AI controls, with no toast.
 */
export function isAiWriterUnavailable(error: unknown): boolean {
  if (!isHttpError(error)) return false;
  const reason = apiErrorReasonOf(error);
  if (error.status === 403) return true;
  if (error.status === 404) return reason === AI_WRITER_DISABLED;
  return error.status === 422 && reason === TEAM_ORGANIZATION_REQUIRED;
}

/**
 * Suggestions for one builder field (`POST /app/ai/suggestions`): words, reply lines or tags
 * (several), or one message. `context` is free text the writer folds in (cut to 500).
 */
export async function suggestAutomationText({
  target,
  triggerType,
  context,
}: {
  target: AiWriterTarget;
  triggerType: string;
  context?: string;
}): Promise<string[]> {
  const contextText = optionalText(context, AI_WRITER_CONTEXT_MAX_LENGTH);
  const res = await apiClient.post<unknown>(`${AI_API}/suggestions`, {
    target,
    trigger_type: triggerType,
    ...(contextText ? { context: contextText } : {}),
  });
  return aiSuggestionsWire.parse(res.data).suggestions;
}

/**
 * A broadcast message written for one account (`POST /app/ai/broadcast-message`), from the
 * broadcast's name and the text so far when there are any.
 */
export async function writeBroadcastMessage({
  channelAccountId,
  broadcastName,
  currentText,
}: {
  channelAccountId: string;
  broadcastName?: string;
  currentText?: string;
}): Promise<string> {
  const name = optionalText(broadcastName, AI_WRITER_BROADCAST_NAME_MAX_LENGTH);
  const text = optionalText(currentText, AI_WRITER_BROADCAST_TEXT_MAX_LENGTH);
  const res = await apiClient.post<unknown>(`${AI_API}/broadcast-message`, {
    channel_account_id: channelAccountId,
    ...(name ? { broadcast_name: name } : {}),
    ...(text ? { current_text: text } : {}),
  });
  return aiBroadcastMessageWire.parse(res.data).text;
}
