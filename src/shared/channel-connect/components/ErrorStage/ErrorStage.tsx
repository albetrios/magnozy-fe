import { useTranslation } from 'react-i18next';

import {
  CONNECT_KEYS as KEYS,
  CONNECT_NS,
  CONNECT_TEST_IDS as IDS,
} from '@/shared/channel-connect/channel-connect.constants.ts';
import { StageHeader } from '@/shared/channel-connect/components/StageHeader/index.ts';
import type { ConnectErrorKind } from '@/shared/channel-connect/connect-model.ts';
import {
  CONNECT_CTA_CLASS,
  CONNECT_SECONDARY_CLASS,
} from '@/shared/channel-connect/connect-styles.ts';
import { X } from '@/shared/icons/index.ts';

/**
 * Props for the connect flow's Error stage: the error kind, the account handle, and its
 * retry and back actions.
 */
export interface ErrorStageProps {
  kind: ConnectErrorKind;
  handle?: string;
  onRetry: () => void;
  onBack: () => void;
  /** The back button's label — onboarding's inline variant says "Back". */
  backLabel?: string;
  /** `perm`: the permissions Meta said were off — the title and body name them. */
  missing?: readonly string[];
  /** `noacct`: the business portfolio, named in the body when known. */
  business?: string;
  /** `oneelse`: the workspace the account answers in, named in the body when known. */
  workspace?: string;
}

const asList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];

/**
 * The error stage (connect-instagram.md › Error stages): the blush tile with its cross, what
 * happened, a grey "How to fix it" box with numbered steps, the butter Try again (or Try
 * another account) beside Back to accounts, and the reassurance note.
 */
export function ErrorStage({
  kind,
  handle,
  onRetry,
  onBack,
  backLabel,
  missing = [],
  business,
  workspace,
}: ErrorStageProps) {
  const { t } = useTranslation(CONNECT_NS);
  const labels = missing.map((id) => t(KEYS.error.permission(id), { defaultValue: id }));
  const last = labels.at(-1);
  const permissions =
    labels.length > 1 && last
      ? t(KEYS.error.permissionList, { first: labels.slice(0, -1).join(', '), last })
      : (last ?? '');
  // The variant's named copy when Meta said what it was about (H:8420 — "Reply to
  // comments", "Nora Side Projects", "Studio Collective").
  const named = (name: 'title' | 'body'): boolean => {
    if (kind === 'perm') return permissions !== '';
    if (name === 'title') return false;
    return (kind === 'noacct' && !!business) || (kind === 'oneelse' && !!workspace);
  };
  const part = (name: 'kicker' | 'title' | 'body') =>
    name !== 'kicker' && named(name)
      ? t(KEYS.error.named(kind, name), { handle, permissions, business, workspace })
      : t(KEYS.error.part(kind, name), { handle });
  // `oneelse` names the workspace and the account in its first step when Meta said (H:8420).
  const fixKey =
    kind === 'oneelse' && workspace
      ? KEYS.error.named(kind, 'fix')
      : KEYS.error.part(kind, 'fix');
  const fixes = asList(t(fixKey, { returnObjects: true, handle, workspace }));
  return (
    <div role="alert" className="flex flex-col gap-5" data-testid={IDS.stage('error')}>
      <StageHeader
        kicker={part('kicker')}
        title={part('title')}
        lead={part('body')}
        icon={<X />}
        tint="bg-tone-blush text-tone-blush-foreground rounded-xl -rotate-5"
      />
      <div data-slot="card" className="bg-muted/70 rounded-2xl px-4.5 py-4">
        <h3 className="text-muted-foreground font-mono text-[0.65625rem] tracking-[.08em] uppercase">
          {t(KEYS.error.fixTitle)}
        </h3>
        <ol className="mt-3 flex flex-col gap-2.5 text-[0.84375rem]">
          {fixes.map((line, index) => (
            <li key={line} className="flex items-start gap-2.5">
              <span
                aria-hidden
                data-slot="pill"
                className="bg-card flex size-5.5 flex-none items-center justify-center rounded-full font-mono text-[0.6875rem] font-semibold"
              >
                {index + 1}
              </span>
              <span className="pt-0.5">{line}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          data-testid={IDS.retry}
          onClick={onRetry}
          data-connect-primary=""
          className={CONNECT_CTA_CLASS}
        >
          {t(kind === 'oneelse' ? KEYS.error.retryAnother : KEYS.error.retry)}
        </button>
        <button
          type="button"
          data-testid={IDS.errorBack}
          onClick={onBack}
          className={CONNECT_SECONDARY_CLASS}
        >
          {backLabel ?? t(KEYS.error.back)}
        </button>
      </div>
      <p className="text-muted-foreground text-[0.78125rem]">{t(KEYS.error.note)}</p>
    </div>
  );
}
