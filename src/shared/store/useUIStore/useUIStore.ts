import { create } from 'zustand';

import type { CriticalUpdateContext } from '@/core/version/check.ts';
import { ANALYTICS_EVENTS } from '@/shared/analytics/analytics.constants.ts';
import { captureAnalyticsEvent } from '@/shared/analytics/capture.ts';

/** A critical update counting down in this tab — what the "Update required" notice shows. */
export type CriticalUpdate = Pick<
  CriticalUpdateContext,
  'buildId' | 'reloadAt' | 'reloadNow'
>;

interface UIStore {
  commandPaletteOpen: boolean;
  shortcutsOpen: boolean;
  /** The Appearance drawer (opened from the Account menu's "Appearance & language" row). */
  appearanceOpen: boolean;
  /** The Report a bug panel — its corner button hides below `md`, so the You menu opens it (D30). */
  bugReportOpen: boolean;
  /**
   * The critical update this tab is counting down to (`startVersionCheck`'s
   * `onCriticalUpdate`); `null` while none is. Never cleared: the tab reloads.
   */
  criticalUpdate: CriticalUpdate | null;

  toggleCommandPalette: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleShortcuts: () => void;
  setShortcutsOpen: (open: boolean) => void;
  setAppearanceOpen: (open: boolean) => void;
  toggleAppearance: () => void;
  setBugReportOpen: (open: boolean) => void;
  setCriticalUpdate: (update: CriticalUpdate) => void;
}

/** Ephemeral, per-tab UI state: which overlays are open. */
export const useUIStore = create<UIStore>((set) => ({
  commandPaletteOpen: false,
  shortcutsOpen: false,
  appearanceOpen: false,
  bugReportOpen: false,
  criticalUpdate: null,

  toggleCommandPalette: () =>
    set((s) => {
      const next = !s.commandPaletteOpen;
      if (next) captureAnalyticsEvent(ANALYTICS_EVENTS.commandPaletteOpened);
      return { commandPaletteOpen: next };
    }),
  setCommandPaletteOpen: (commandPaletteOpen) => {
    if (commandPaletteOpen) captureAnalyticsEvent(ANALYTICS_EVENTS.commandPaletteOpened);
    set({ commandPaletteOpen });
  },
  toggleShortcuts: () => set((s) => ({ shortcutsOpen: !s.shortcutsOpen })),
  setShortcutsOpen: (shortcutsOpen) => set({ shortcutsOpen }),
  setAppearanceOpen: (appearanceOpen) => {
    if (appearanceOpen) captureAnalyticsEvent(ANALYTICS_EVENTS.appearanceDialogOpened);
    set({ appearanceOpen });
  },
  toggleAppearance: () =>
    set((s) => {
      const next = !s.appearanceOpen;
      if (next) captureAnalyticsEvent(ANALYTICS_EVENTS.appearanceDialogOpened);
      return { appearanceOpen: next };
    }),
  setBugReportOpen: (bugReportOpen) => set({ bugReportOpen }),
  setCriticalUpdate: (criticalUpdate) => set({ criticalUpdate }),
}));
