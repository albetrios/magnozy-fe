import { useTranslation } from 'react-i18next';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';

/**
 * The "Creator" pill after a part the workspace's plan leaves off (automation-builder.md:7,76;
 * prototype `index.html:4009,4067`): butter, mono, after the part's name.
 */
export function CreatorPill({ testId }: { testId: string }) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <span
      data-slot="pill"
      data-testid={testId}
      className="bg-tone-butter text-tone-butter-foreground rounded-full px-2 font-mono text-[0.59375rem] leading-4.5 font-medium tracking-[.06em] whitespace-nowrap"
    >
      {t(KEYS.collect.creator)}
    </span>
  );
}
