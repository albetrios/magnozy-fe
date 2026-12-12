/**
 * The app shell's shared value sets — the section bar's sections, the design's
 * tones, presence and weekdays. Hand-maintained: a new section is added here
 * with its route's manifest (`nav.section`).
 */
import { z } from 'zod';

/** Machine values of a section in the section bar, in nav order. */
/**
 * The organization's sections in nav order (launch KICKOFF §3.2): the four
 * nav items, then the Dashboard until the automations row retires it (D69).
 */
export const SECTION_VALUES = [
  'automations',
  'inbox',
  'audience',
  'broadcasts',
  'dashboard',
] as const;
/** Zod enum of `section`. */
export const sectionSchema = z.enum(SECTION_VALUES);
/** One `section` value. */
export type Section = z.infer<typeof sectionSchema>;

/** Machine values of the design's `tone` palette. */
export const TONE_VALUES = [
  'butter',
  'lavender',
  'sky',
  'sage',
  'blush',
  'mint',
  'peach',
  'plum',
  'lime',
  'slate',
  'stone',
] as const;
/** Zod enum of `tone`. */
export const toneSchema = z.enum(TONE_VALUES);
/** One `tone` value. */
export type Tone = z.infer<typeof toneSchema>;

/** Machine values of a member's `presence`. */
export const PRESENCE_VALUES = ['online', 'busy', 'away'] as const;
/** Zod enum of `presence`. */
export const presenceSchema = z.enum(PRESENCE_VALUES);
/** One `presence` value. */
export type Presence = z.infer<typeof presenceSchema>;

/** Machine values of a `weekday`, Monday first. */
export const WEEKDAY_VALUES = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
/** Zod enum of `weekday`. */
export const weekdaySchema = z.enum(WEEKDAY_VALUES);
/** One `weekday` value. */
export type Weekday = z.infer<typeof weekdaySchema>;

/** Machine values of why a record is deleted (a member removed, a role deleted). */
export const DELETE_REASON_VALUES = [
  'mistake',
  'duplicate',
  'not_needed',
  'other',
] as const;
/** Zod enum of `delete_reason`. */
export const deleteReasonSchema = z.enum(DELETE_REASON_VALUES);
/** One `delete_reason` value. */
export type DeleteReason = z.infer<typeof deleteReasonSchema>;
