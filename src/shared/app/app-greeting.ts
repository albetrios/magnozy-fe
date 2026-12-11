/** The part of the day a greeting names. */
export type GreetingPart = 'morning' | 'afternoon' | 'evening';

/**
 * The greeting for an hour on the organization-local clock:
 * "Good morning" before 12:00, "Good afternoon" 12:00–16:59, "Good evening" from
 * 17:00. The real clock, with no clamp. One rule for the boot splash and the
 * Dashboard.
 */
export function greetingFor(hour: number): GreetingPart {
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}
