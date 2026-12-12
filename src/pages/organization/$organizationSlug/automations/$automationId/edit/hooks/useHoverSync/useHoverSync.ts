import { useEffect, useRef, useState } from 'react';

import { BUILDER_TIMING_MS } from '../../edit.constants.ts';

/**
 * A value that follows the pointer after it rests (the preview follows a hovered section after
 * 130ms, H:9298), so sweeping across the timeline does not flicker the phone.
 */
export function useHoverSync<V>(initial: V): [V, (next: V) => void, (next: V) => void] {
  const [value, setValue] = useState(initial);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const hover = (next: V) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setValue(next), BUILDER_TIMING_MS.hoverSync);
  };
  const set = (next: V) => {
    window.clearTimeout(timer.current);
    setValue(next);
  };
  return [value, hover, set];
}
