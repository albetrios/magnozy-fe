import { z } from 'zod';

/** Name 1–60, "What you do" ≤ 60 (D56; SR:66–67). */
export const NAME_MAX = 60;
/** The longest "What you do" title the profile form accepts. */
export const TITLE_MAX = 60;

/** The "About you" form (H:7567–7570). */
export const aboutYouSchema = z.object({
  name: z.string().trim().min(1).max(NAME_MAX),
  title: z.string().trim().max(TITLE_MAX),
});
/** The "About you" form's values, inferred from `aboutYouSchema`. */
export type AboutYouInput = z.infer<typeof aboutYouSchema>;

/**
 * Profile completeness as the drop scores it (H:7887): a name is half, what you do is
 * 30 and a photo the last 20.
 */
export function profileCompleteness(input: {
  name: string;
  title: string;
  hasPhoto: boolean;
}): number {
  return (
    (input.name.trim() ? 50 : 0) +
    (input.title.trim() ? 30 : 0) +
    (input.hasPhoto ? 20 : 0)
  );
}
