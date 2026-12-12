import { createContext } from 'react';

import type { SettingsSectionRef } from './settings-sections.ts';

/**
 * The section the content pane shows, handed to its header by the modal so
 * every panel's head row draws the section's tile without passing it.
 */
export const SettingsSectionContext = createContext<SettingsSectionRef | null>(null);
