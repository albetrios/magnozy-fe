import { useIsFetching } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

/** No read in flight for this long (ms): one screen's reads start each other within it. */
const QUIET_MS = 200;

/** The longest (ms) a slow or stuck read holds the others back. */
const LONGEST_WAIT_MS = 1_500;

/**
 * Whether the screen's own first reads have answered — for a number in the frame (a nav badge)
 * that must not compete with them for the connection and the server. Turns `true` once and stays:
 * a later page change or poll does not take the number away.
 */
export function useFirstReadsDone(): boolean {
  const isReading = useIsFetching() > 0;
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done || isReading) return;
    const timer = window.setTimeout(() => setDone(true), QUIET_MS);
    return () => window.clearTimeout(timer);
  }, [done, isReading]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDone(true), LONGEST_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return done;
}
