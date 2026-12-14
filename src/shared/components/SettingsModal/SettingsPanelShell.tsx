import { use } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';

import { SETTINGS_KEYS, SETTINGS_NS } from './settings.constants.ts';
import { useSettingsSectionHeading, useWorkspaceName } from './settings-heading.ts';
import { SettingsSectionContext } from './settings-section-context.ts';
import type { SettingsSection } from './settings-sections.ts';

interface SectionHeaderProps {
  title: string;
  description?: string;
  /** Overrides the scope eyebrow (the connected-account page's "Connected account"). */
  eyebrow?: string;
  /** Optional inline-end meta, as a small muted line under the description. */
  meta?: string;
}

/**
 * The head of every settings page, as the drop draws it (H:2502–2506, density
 * layer H:489–490, phones H:1556–1558): a DM Mono eyebrow naming the scope ("Your
 * settings" / "Workspace settings · {Workspace}"), the page title (Bricolage 800,
 * 28px; 32px on a phone) and its sub line (14px; 15px on a phone, max 560px). It
 * scrolls with the page; the frame owns the close button and the phone's sticky
 * back bar, so nothing here makes room for them except the title's end padding.
 */
export function SectionHeader({ title, description, eyebrow, meta }: SectionHeaderProps) {
  const { t } = useTranslation(SETTINGS_NS);
  const section = use(SettingsSectionContext);
  const workspace = useWorkspaceName();
  const scopeEyebrow =
    eyebrow ??
    (section?.scope === 'organization'
      ? t(SETTINGS_KEYS.frame.eyebrowOrganization, { workspace })
      : t(SETTINGS_KEYS.frame.eyebrowAccount));
  return (
    <header
      className="flex flex-col pe-12 max-md:pe-0"
      data-testid="settings-section-header"
    >
      <p className="text-muted-foreground font-mono text-[0.65625rem] font-medium tracking-[0.08em] uppercase">
        {scopeEyebrow}
      </p>
      <h1
        className={cn(
          'font-heading mt-1.25 text-[1.75rem] leading-[1.04] font-extrabold tracking-[-0.045em] text-balance',
          'max-md:mt-1.5 max-md:text-[2rem]',
        )}
        data-testid="settings-section-title"
      >
        {title}
      </h1>
      {description ? (
        <p className="text-muted-foreground mt-1.25 max-w-140 text-sm leading-normal text-pretty max-md:mt-1.5 max-md:text-[0.9375rem] max-md:leading-[1.45]">
          {description}
        </p>
      ) : null}
      {meta ? (
        <p className="text-muted-foreground text-caption mt-1 tabular-nums">{meta}</p>
      ) : null}
    </header>
  );
}

interface SettingsSectionHeaderProps {
  section: SettingsSection;
  /** A small line under the description, when a section has one. */
  meta?: string;
  /** Replace the section's title (the connected-account page uses the handle). */
  title?: string;
  /** Replace the section's sub line. */
  description?: string;
  /** Replace the scope eyebrow. */
  eyebrow?: string;
}

/**
 * The head of a settings page with that section's own copy. Every panel draws it, and
 * so does the frame's stand-in while the panel's code loads — one source, so the
 * header seen first is the header that stays.
 */
export function SettingsSectionHeader({
  section,
  meta,
  title,
  description,
  eyebrow,
}: SettingsSectionHeaderProps) {
  const heading = useSettingsSectionHeading(section);
  return (
    <SectionHeader
      title={title ?? heading.title}
      description={description ?? heading.description}
      eyebrow={eyebrow}
      meta={meta}
    />
  );
}
