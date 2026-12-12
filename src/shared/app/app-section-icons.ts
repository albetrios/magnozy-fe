import type { Section } from '@/shared/api/app/app-schema.ts';
import {
  type AppIcon,
  House,
  Megaphone,
  MessageCircle,
  Users,
  Zap,
} from '@/shared/icons/index.ts';

/**
 * Each section's icon — the nav, All sections and ⌘K draw the section with it.
 * Its own module so `app-sections.ts` stays free of icon imports.
 */
export const APP_SECTION_ICONS: Readonly<Record<Section, AppIcon>> = {
  automations: Zap,
  inbox: MessageCircle,
  audience: Users,
  broadcasts: Megaphone,
  dashboard: House,
};
