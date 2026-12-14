import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';

import { type Place, PLACE_LOOK, placeFill, PLACES } from '../../start-catalog.ts';
import {
  AUTOMATIONS_NS,
  START_PICKER_KEYS as KEYS,
  START_PICKER_TEST_IDS as IDS,
} from './start-picker.constants.ts';
import { scratchCount } from './start-picker.model.ts';

/**
 * Props for the start picker's place navigation: the selected place, the panel it
 * controls and its change handler.
 */
export interface PlaceNavProps {
  /** `null` while a search runs — no tab is selected. */
  place: Place | null;
  panelId: string;
  onPlace: (place: Place) => void;
}

/**
 * The seven places (keys 1–7): a 204px rail from `md` up, a chip row under the header on
 * phones with the selected chip scrolled to the centre.
 */
export function PlaceNav({ place, panelId, onPlace }: PlaceNavProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const selected = useRef<HTMLButtonElement>(null);
  const scrolled = useRef(false);

  useEffect(() => {
    // Instant on open, smooth on change (new-automation.md › Places nav).
    // Nothing is selected while a search runs.
    if (place === null) return;
    selected.current?.scrollIntoView?.({
      block: 'nearest',
      inline: 'center',
      behavior: scrolled.current ? 'smooth' : 'instant',
    });
    scrolled.current = true;
  }, [place]);

  return (
    <div
      role="tablist"
      aria-label={t(KEYS.navAria)}
      aria-orientation="vertical"
      className="border-border flex flex-none [scrollbar-width:none] gap-1.5 overflow-auto border-b px-4 py-2 md:w-51 md:flex-col md:gap-0.5 md:border-e md:border-b-0 md:px-2 md:py-3"
    >
      {PLACES.map((value) => {
        const { icon: Icon } = PLACE_LOOK[value];
        const fill = placeFill(value);
        const isSelected = value === place;
        return (
          <button
            key={value}
            ref={isSelected ? selected : undefined}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-controls={panelId}
            data-testid={IDS.place(value)}
            data-slot="place-tab"
            onClick={() => onPlace(value)}
            data-selected={isSelected}
            className={cn(
              'flex min-h-11 flex-none items-center gap-2.5 rounded-full border-[1.5px] px-3 py-1 text-[0.84375rem] font-bold whitespace-nowrap transition-colors md:min-h-10 md:w-full md:rounded-xl md:border-transparent md:p-2',
              isSelected
                ? // The picked place: its pastel at 55% over the card, so its own tile still stands out.
                  cn('border-hard md:border-hard text-hard', fill.active)
                : 'border-border hover:bg-muted',
            )}
          >
            <span
              aria-hidden
              className={cn(
                'text-hard flex size-6.5 flex-none items-center justify-center rounded-sm md:size-7.5',
                fill.bg,
              )}
            >
              <Icon className="size-3.75" />
            </span>
            <span className="min-w-0 flex-1 truncate text-start">
              {t(KEYS.placeTab(value))}
            </span>
            <span
              data-slot="pill"
              className={cn(
                // The prototype's count pill (fwCountStyle): 20px high, 8px inline padding, line2 grey;
                // the picked row's pill darkens to the ink at 12%.
                'hidden h-5 min-w-5 flex-none items-center justify-center rounded-full px-2 font-mono text-[0.71875rem] leading-none font-semibold md:inline-flex',
                isSelected ? 'bg-hard/12 text-hard' : 'bg-hard/6 text-muted-foreground',
              )}
            >
              {scratchCount(value)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
