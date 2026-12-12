import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import type { ShellNav } from '@/shared/layouts/AppLayout/shell-nav.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';

/**
 * The top nav from `md` (H:877, H:8181–8185): four items with 18px icons.
 * Current: the soft primary fill, deep ink, 600 and `aria-current="page"`.
 * At 940px and below an item that is not current keeps only its icon (its
 * label stays as screen-reader text, so the name never changes).
 */
export function TopNav({
  nav,
  organizationSlug,
}: {
  nav: ShellNav;
  organizationSlug: string;
}) {
  const { t } = useTranslation(LAYOUT_NS);
  return (
    <nav
      aria-label={t(LAYOUT_KEYS.app.shell.nav)}
      data-testid="top-nav"
      className="hidden items-center gap-0.5 md:flex"
    >
      {nav.items.map((entry) => {
        const current = entry === nav.current;
        return (
          <Link
            key={entry.id}
            to={entry.to}
            params={{ organizationSlug }}
            aria-current={current ? 'page' : undefined}
            data-testid={`nav-${entry.id}`}
            className={cn(
              'text-body flex h-10 items-center gap-2 rounded-md px-2 transition-colors min-[67.5rem]:px-3',
              current
                ? 'bg-accent text-accent-foreground font-semibold'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground font-medium',
            )}
          >
            <entry.icon className="size-4.5 flex-none" aria-hidden />
            <span className={cn(!current && 'max-[58.75rem]:sr-only')}>
              {t(entry.labelKey, { ns: entry.labelNs })}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
