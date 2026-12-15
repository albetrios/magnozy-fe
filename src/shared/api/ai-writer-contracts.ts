import { z } from 'zod';

import type { ApiData } from '@/core/http/api.ts';
import { wireSchema } from '@/core/http/wire-schema.ts';

/**
 * magnozy-be's AI writer (`POST /app/ai/suggestions`, `POST /app/ai/broadcast-message`,
 * ai-writer.dto.ts). Checked against the OpenAPI types at compile time (`wireSchema`).
 */

/** What the automation builder's AI buttons write (magnozy-be `AI_WRITER_TARGETS`). */
export type AiWriterTarget =
  'keywords' | 'replies' | 'hello' | 'follow' | 'message' | 'tags';

/** The longest `context` the suggestions route takes (`AI_WRITER_CONTEXT_MAX_LENGTH`). */
export const AI_WRITER_CONTEXT_MAX_LENGTH = 500;

/** The longest `broadcast_name` the broadcast route takes (`AI_WRITER_BROADCAST_NAME_MAX_LENGTH`). */
export const AI_WRITER_BROADCAST_NAME_MAX_LENGTH = 100;

/** The longest `current_text` the broadcast route takes, and its answer's cap (1,000). */
export const AI_WRITER_BROADCAST_TEXT_MAX_LENGTH = 1000;

/** `POST /app/ai/suggestions` → `{ suggestions }`. */
export const aiSuggestionsWire = wireSchema<
  NonNullable<ApiData<'/app/ai/suggestions', 'post'>>
>()(z.object({ suggestions: z.array(z.string()) }));

/** `POST /app/ai/broadcast-message` → `{ text }`. */
export const aiBroadcastMessageWire = wireSchema<
  NonNullable<ApiData<'/app/ai/broadcast-message', 'post'>>
>()(z.object({ text: z.string() }));
