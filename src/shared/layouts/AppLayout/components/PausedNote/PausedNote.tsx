import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import { Pause } from '@/shared/icons/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';

/** Props for the top bar's pause note: the paused account and whether this member may resume it. */
export interface PausedNoteProps {
  accountId: string;
  /** `@handle`, for screen readers and the link's name. */
  handle: string;
  canResume: boolean;
}

/**
 * What the top bar says in the live stats' place while the current account is paused in Settings
 * (AU-S1): "Paused" and, for whoever may, a Resume link to the account's settings page. Unlike
 * the stats it is shown at once and read aloud — nothing else in the bar says it. From 900px, as
 * the stats; the words come in from 1240px, as the runs do, and until then the pause icon alone is the link — a
 * longer language's words ("Pausiert Fortsetzen") push the bar's controls out below that. The
 * handle goes in as data, not in a sentence of its own: the shell's copy is on the first-paint path.
 */
export function PausedNote({ accountId, handle, canResume }: PausedNoteProps) {
  const { t } = useTranslation(LAYOUT_NS);
  const paused = t(LAYOUT_KEYS.app.shell.accountPaused);
  const resume = `${t(LAYOUT_KEYS.app.shell.resumeAccount)} ${handle}`;
  const words = (
    <>
      <Pause aria-hidden className="text-muted-foreground size-3.5 flex-none" />
      <span aria-hidden className="text-muted-foreground hidden min-[77.5rem]:inline">
        {paused}
      </span>
    </>
  );
  return (
    <div
      data-testid="header-account-paused"
      className="text-tiny me-1 hidden items-center font-mono whitespace-nowrap min-[56.25rem]:flex"
    >
      <span className="sr-only">
        {handle} {paused}
      </span>
      {canResume ? (
        <Link
          to="."
          hash={settingsHash('organization', 'connected-accounts', accountId)}
          search={(prev) => prev}
          aria-label={resume}
          title={resume}
          data-testid="header-account-resume"
          className="text-foreground focus-visible:outline-link inline-flex min-h-6 min-w-6 items-center justify-center gap-1.75 rounded-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {words}
          <span className="hidden underline underline-offset-2 min-[77.5rem]:inline">
            {t(LAYOUT_KEYS.app.shell.resumeAccount)}
          </span>
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1.75" title={paused}>
          {words}
        </span>
      )}
    </div>
  );
}
