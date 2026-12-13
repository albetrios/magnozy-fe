import { useTranslation } from 'react-i18next';

import { Plus, User } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import { AiButton } from '../AiButton/index.ts';
import { withTheirName } from './hello-name.ts';

/** Props for the hello composer's toolbar: the text and its setter. */
export interface HelloToolbarProps {
  text: string;
  onText: (text: string) => void;
}

const TOOL =
  'flex size-8 flex-none items-center justify-center rounded-lg border bg-card hover:bg-muted disabled:opacity-50';

/**
 * The hello composer's toolbar (automation-builder.md row 6): "MESSAGE", the version chip A
 * (+ for another version — versions after the first are kept as saved, D113), "Add their
 * name" and the AI button.
 */
export function HelloToolbar({ text, onText }: HelloToolbarProps) {
  const { t } = useTranslation(BUILDER_NS);
  const addName = () => {
    const next = withTheirName(text);
    if (next === null) notify.info(t(KEYS.toast.nameAlready));
    else onText(next);
  };
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-muted-foreground flex-1 font-mono text-[0.6875rem] tracking-[.08em] uppercase">
        {t(KEYS.hello.message)}
      </span>
      <span
        data-slot="pill"
        title={t(KEYS.hello.version)}
        className="bg-foreground text-background flex size-8 items-center justify-center rounded-full text-[0.8125rem] font-bold"
      >
        <span className="sr-only">{t(KEYS.hello.version)} </span>
        <span aria-hidden="true">{t(KEYS.hello.versionLetter)}</span>
      </span>
      <button
        type="button"
        data-slot="icon-button"
        disabled
        aria-label={t(KEYS.hello.addVersion)}
        title={t(KEYS.hello.versionNote)}
        className={TOOL}
      >
        <Plus aria-hidden className="size-3.5" />
      </button>
      <button
        type="button"
        data-slot="icon-button"
        data-testid={IDS.helloAddName}
        aria-label={t(KEYS.hello.addName)}
        title={t(KEYS.hello.addNameTip)}
        onClick={addName}
        className={TOOL}
      >
        <User aria-hidden className="size-4" />
      </button>
      <AiButton target="hello" onSuggest={(lines) => onText(lines[0] ?? text)} />
    </div>
  );
}
