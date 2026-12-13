import type { ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { ChevronRight, Search, X } from '@/shared/icons/index.ts';

import { SETTINGS_KEYS, SETTINGS_NS } from './settings.constants.ts';
import type {
  SettingsNavGroup,
  SettingsSection,
  SettingsSectionRef,
} from './settings-sections.ts';
import { filterNav, withActiveSection } from './settings-sections.ts';

/** Phone list icon tiles (H:1536–1539): every section has one of the five pastels. */
const PHONE_TILE_CLASSES: Readonly<Partial<Record<SettingsSection, string>>> = {
  account: 'bg-tone-sky text-tone-sky-foreground',
  'api-keys': 'bg-tone-sky text-tone-sky-foreground',
  security: 'bg-tone-mint text-tone-mint-foreground',
  billing: 'bg-tone-mint text-tone-mint-foreground',
  sessions: 'bg-tone-butter text-tone-butter-foreground',
  general: 'bg-tone-butter text-tone-butter-foreground',
  roles: 'bg-tone-butter text-tone-butter-foreground',
  notifications: 'bg-tone-blush text-tone-blush-foreground',
  members: 'bg-tone-blush text-tone-blush-foreground',
};
const PHONE_TILE_DEFAULT = 'bg-tone-lavender text-tone-lavender-foreground';

/**
 * A nav glyph's classes. From md it takes the row's ink, set on the glyph itself: in dark
 * the pastel-tile rule (index.css) colours the tile span, which `md:text-current` cannot
 * outrank; the design draws the nav monochrome.
 */
function navGlyphClass(active: boolean): string {
  return cn(
    'size-4.25 max-md:size-4.5 md:text-foreground',
    active
      ? 'min-[56.25rem]:text-accent-foreground'
      : 'min-[56.25rem]:text-muted-foreground',
  );
}

/** What an item shows after its label: a value (phones) and a tail (badge / dot). */
export interface SettingsNavDecoration {
  /** The value column — shown on phones only (H:1540–1541). */
  value?: string;
  /** A trailing mark: the Studio plan badge, the needs-attention dot. */
  tail?: ReactNode;
  /**
   * Screen-reader words after the shown label when the tail carries meaning
   * ("plan feature"). Added to the name, never replacing it: an `aria-label` would
   * drop the shown badge text from the name (WCAG 2.5.3).
   */
  hint?: string;
}

interface SettingsNavProps {
  /** Groups already filtered by context + permission (parent owns gating). */
  groups: readonly SettingsNavGroup[];
  active: SettingsSectionRef;
  onSelect: (next: SettingsSectionRef) => void;
  /** Close the whole sheet — the list screen's × on narrow screens. */
  onClose: () => void;
  decorations?: Readonly<Partial<Record<SettingsSection, SettingsNavDecoration>>>;
  className?: string;
}

/**
 * The Settings side list (H:2486–2499, H:7548–7559). From 900px it is the 232px rail
 * beside the page: a 19px title, a 36px search, the "You" / "Workspace" groups in DM
 * Mono, 40px items (17px icon, 13.5px label, the open one on the accent pair). Below
 * 900px it is the first screen: a large title with its own close button, a 48px
 * search, and on phones (≤767px) iOS-style inset grouped rows — 56px, a coloured 30px
 * icon tile, the section's value on the right, a chevron on the open one.
 */
export function SettingsNav({
  groups,
  active,
  onSelect,
  onClose,
  decorations,
  className,
}: SettingsNavProps) {
  const { t } = useTranslation(SETTINGS_NS);
  const [query, setQuery] = useState('');
  /**
   * The section the current query was typed against. This aside never unmounts, so
   * a query typed on one section would outlive every later navigation (a deep link,
   * a picked result) and keep the rail narrowed to a finished search (QA-V3-4). The
   * search belongs to the visit that typed it: it is dropped the moment the active
   * section moves on. Adjusting state during render, as React documents for this.
   */
  const [queryFor, setQueryFor] = useState(active);
  if (queryFor.scope !== active.scope || queryFor.section !== active.section) {
    setQueryFor(active);
    setQuery('');
  }
  const matches = useMemo(
    () => filterNav(groups, query, (key) => t(key)),
    [groups, query, t],
  );
  // Searching does not navigate, so the open section stays listed even when it does
  // not match (`withActiveSection`) — the rail never contradicts the page beside it.
  const visible = useMemo(
    () => withActiveSection(matches, groups, active),
    [matches, groups, active],
  );
  const searching = query.trim().length > 0;
  const matchCount = matches.reduce((total, group) => total + group.items.length, 0);

  return (
    <aside
      aria-label={t(SETTINGS_KEYS.nav.ariaSections)}
      data-testid="settings-nav"
      className={cn(
        'bg-card flex min-h-0 flex-col overflow-y-auto border-e',
        'min-[56.25rem]:w-58 min-[56.25rem]:shrink-0 min-[56.25rem]:px-3 min-[56.25rem]:py-4',
        'max-[56.25rem]:flex-1 max-[56.25rem]:border-e-0 max-[56.25rem]:px-4 max-[56.25rem]:pt-7 max-[56.25rem]:pb-6',
        'max-md:bg-background max-md:px-4 max-md:pt-1 max-md:pb-[calc(2rem+env(safe-area-inset-bottom,0rem))]',
        className,
      )}
    >
      <div
        className={cn(
          'font-heading flex items-center justify-between gap-2.5 font-extrabold tracking-[-0.04em]',
          'min-[56.25rem]:p-2 min-[56.25rem]:text-[1.1875rem]',
          'max-[56.25rem]:px-1 max-[56.25rem]:pb-3.5 max-[56.25rem]:text-[1.75rem]',
          'max-md:min-h-15 max-md:px-0 max-md:pt-1 max-md:pb-2 max-md:text-[2rem]',
        )}
      >
        <h2>{t(SETTINGS_KEYS.dialog.title)}</h2>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onClose}
          aria-label={t(SETTINGS_KEYS.frame.close)}
          data-testid="settings-list-close"
          className="text-foreground size-11 rounded-lg max-md:-me-1 min-[56.25rem]:hidden"
        >
          <X className="size-6" aria-hidden />
        </Button>
      </div>

      <div className="mb-1">
        <div className="relative">
          <Search
            className="text-disabled pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t(SETTINGS_KEYS.nav.searchPlaceholder)}
            aria-label={t(SETTINGS_KEYS.nav.searchAria)}
            data-testid="settings-search"
            className={cn(
              'border-border bg-card text-foreground placeholder:text-muted-foreground focus-visible:border-primary w-full rounded-md border ps-9 pe-3 text-sm outline-none',
              'min-[56.25rem]:min-h-10',
              'max-[56.25rem]:min-h-12 max-[56.25rem]:rounded-lg max-md:text-base',
            )}
          />
        </div>
        {/* How many sections the query matched, for screen readers: the open section stays
            listed regardless, so the count is what says whether it is there as a match. The
            design shows no count line (H:7540), so it is not drawn. */}
        {searching ? (
          <output
            aria-live="polite"
            className="sr-only"
            data-testid="settings-search-count"
          >
            {t(SETTINGS_KEYS.nav.matches, { count: matchCount })}
          </output>
        ) : null}
      </div>

      <nav
        aria-label={t(SETTINGS_KEYS.nav.ariaSettings)}
        className="flex flex-col"
        data-testid="settings-nav-list"
      >
        {matches.length === 0 ? <NavSearchEmpty onClear={() => setQuery('')} /> : null}
        {visible.map((group) => (
          <div key={group.scope}>
            <p
              className={cn(
                'text-muted-foreground font-mono text-[0.65625rem] font-medium tracking-[0.08em] uppercase',
                'min-[56.25rem]:p-2',
                'max-[56.25rem]:px-3 max-[56.25rem]:pt-4 max-[56.25rem]:pb-1.5',
                'max-md:px-1 max-md:pt-6 max-md:pb-2 max-md:text-[0.6875rem]',
              )}
            >
              <span className="max-md:hidden">{t(group.labelKey)}</span>
              <span className="md:hidden">
                {t(
                  group.scope === 'account'
                    ? SETTINGS_KEYS.nav.phoneGroups.account
                    : SETTINGS_KEYS.nav.phoneGroups.organization,
                )}
              </span>
            </p>
            <ul
              className={cn(
                'flex flex-col gap-px',
                'max-md:border-border max-md:bg-card max-md:gap-0 max-md:overflow-hidden max-md:rounded-2xl max-md:border',
              )}
            >
              {group.items.map((item) => {
                const isActive =
                  item.scope === active.scope && item.section === active.section;
                const decoration = decorations?.[item.section];
                return (
                  <li
                    key={`${item.scope}/${item.section}`}
                    className="max-md:not-first:before:bg-muted relative max-md:not-first:before:absolute max-md:not-first:before:start-13.5 max-md:not-first:before:end-0 max-md:not-first:before:top-0 max-md:not-first:before:h-px"
                  >
                    <button
                      type="button"
                      data-slot="nav-item"
                      onClick={() => {
                        setQuery('');
                        onSelect({ scope: item.scope, section: item.section });
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      data-testid={`settings-nav-${item.scope}-${item.section}`}
                      className={cn(
                        'flex w-full items-center text-start font-semibold whitespace-nowrap transition-colors duration-150',
                        'min-[56.25rem]:min-h-10 min-[56.25rem]:gap-2.25 min-[56.25rem]:rounded-md min-[56.25rem]:px-3 min-[56.25rem]:text-[0.84375rem]',
                        isActive
                          ? 'min-[56.25rem]:bg-accent min-[56.25rem]:text-accent-foreground'
                          : 'min-[56.25rem]:text-muted-foreground min-[56.25rem]:hover:bg-muted',
                        'max-[56.25rem]:text-foreground max-[56.25rem]:hover:bg-muted max-[56.25rem]:min-h-12.5 max-[56.25rem]:gap-3 max-[56.25rem]:rounded-md max-[56.25rem]:px-3 max-[56.25rem]:text-[0.96875rem]',
                        'max-md:active:bg-muted max-md:min-h-14 max-md:rounded-none max-md:py-1.5 max-md:ps-3 max-md:pe-3.5 max-md:text-base',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'inline-flex shrink-0 items-center justify-center',
                          'max-md:size-7.5 max-md:rounded-sm',
                          PHONE_TILE_CLASSES[item.section] ?? PHONE_TILE_DEFAULT,
                          'md:bg-transparent md:text-current',
                        )}
                      >
                        <item.icon className={navGlyphClass(isActive)} />
                      </span>
                      <span className="min-w-0 flex-1 truncate">{t(item.labelKey)}</span>
                      {decoration?.value ? (
                        <span
                          aria-hidden="true"
                          className="text-muted-foreground hidden max-w-[42%] truncate text-[0.9375rem] font-medium max-md:block"
                          data-testid={`settings-nav-value-${item.section}`}
                        >
                          {decoration.value}
                        </span>
                      ) : null}
                      {decoration?.tail ?? null}
                      {decoration?.hint ? (
                        <span className="sr-only">
                          {' · '}
                          {decoration.hint}
                        </span>
                      ) : null}
                      {/* Below 900px every row of the list pushes a page, so each carries the chevron. */}
                      <ChevronRight
                        aria-hidden
                        className="text-disabled size-4 shrink-0 min-[56.25rem]:hidden rtl:rotate-180"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}

/** No section matched the query: say so, and offer the way back to the full list. */
function NavSearchEmpty({ onClear }: { onClear: () => void }) {
  const { t } = useTranslation(SETTINGS_NS);
  return (
    <div
      className="flex flex-col items-start gap-2 p-3"
      data-testid="settings-nav-empty"
      role="status"
    >
      <p className="text-muted-foreground text-[0.84375rem]">
        {t(SETTINGS_KEYS.frame.searchEmpty)}
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onClear}
        data-testid="settings-search-clear"
      >
        {t(SETTINGS_KEYS.nav.clearSearch)}
      </Button>
    </div>
  );
}

/** The plan badge of a plan-gated item (H:7543–7546): a lavender → blush chip, crown. */
export function SettingsPlanBadge({ label }: { label: string }) {
  return (
    <span
      aria-hidden="true"
      data-slot="pill"
      data-testid="settings-plan-badge"
      className="from-tone-lavender to-tone-blush text-primary border-border-strong ms-auto inline-flex h-5 shrink-0 items-center gap-1 rounded-full border bg-linear-to-r ps-1.5 pe-2 text-[0.6875rem] leading-none font-extrabold tracking-[0.01em]"
    >
      <CrownGlyph />
      {label}
    </span>
  );
}

function CrownGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-3 shrink-0 fill-none stroke-current stroke-2"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11.56 3.27a.5.5 0 0 1 .88 0l2.95 5.67a1 1 0 0 0 1.52.29l4.27-3.66a.5.5 0 0 1 .8.52l-2.83 10.24a1 1 0 0 1-.96.73H5.81a1 1 0 0 1-.96-.73L2.02 6.09a.5.5 0 0 1 .8-.52l4.27 3.66a1 1 0 0 0 1.52-.29z" />
      <path d="M5 21h14" />
    </svg>
  );
}

/** The 8px needs-attention dot (connected accounts, H:7547). */
export function SettingsAttentionDot() {
  return (
    <span
      aria-hidden="true"
      data-testid="settings-attention-dot"
      className="bg-destructive size-2 shrink-0 rounded-full"
    />
  );
}
