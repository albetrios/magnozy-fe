import './workspace-step.css';

import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { Button } from '@/shared/components/ui/button.tsx';
import { Check, Pencil, User } from '@/shared/icons/index.ts';
import type { OnboardingConnection } from '@/shared/store/useOnboardingStore/index.ts';

import {
  ONBOARDING_KEYS as KEYS,
  ONBOARDING_NS,
  ONBOARDING_TEST_IDS as IDS,
  ONBOARDING_TIMING_MS,
  WORKSPACE_NAME_MAX,
} from '../../onboarding.constants.ts';
import { heroTextOf, savedWorkspaceName } from '../../onboarding-flow.ts';
import { StepActions } from '../StepActions/index.ts';

/**
 * Props for the onboarding wizard's workspace step: the workspace name, whether it is a
 * joined one, and its rename and continue handlers.
 */
export interface WorkspaceStepProps {
  name: string;
  connection: OnboardingConnection | null;
  firstName: string;
  /** An invited user's workspace — shown, never renamed. */
  joined: boolean;
  busy: boolean;
  onRename: (name: string) => void;
  onContinue: () => void;
}

/**
 * Step 2 — Your workspace (onboarding.md › Step 2; H:3567–3580): the 90px hero avatar in
 * its pastel ring with the Connected / Ready badge, the tag, "Your workspace: {name}" with
 * the rename pencil, the sub line and Continue. Rename: the field is focused and selected
 * (40ms), Enter or Save keeps the trimmed name (empty keeps the previous one), Esc cancels,
 * 40 characters at most.
 */
export function WorkspaceStep({
  name,
  connection,
  firstName,
  joined,
  busy,
  onRename,
  onContinue,
}: WorkspaceStepProps) {
  const { t } = useTranslation(ONBOARDING_NS);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);
  const inputRef = useRef<HTMLInputElement>(null);
  const pencilRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!editing) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, ONBOARDING_TIMING_MS.renameFocus);
    return () => window.clearTimeout(timer);
  }, [editing]);

  const close = () => {
    setEditing(false);
    window.setTimeout(() => pencilRef.current?.focus(), 0);
  };
  const save = () => {
    onRename(savedWorkspaceName(draft, name));
    close();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      save();
    } else if (event.key === 'Escape') {
      event.stopPropagation();
      close();
    }
  };

  let sub = t(KEYS.workspace.subSkipped);
  if (joined) sub = t(KEYS.workspace.subJoined);
  else if (connection)
    sub = t(KEYS.workspace.subConnected, { handle: connection.handle });

  return (
    <div
      className="flex flex-1 flex-col items-center pt-2 text-center"
      data-onboarding-step="workspace"
    >
      <span className="relative flex size-26 items-center justify-center">
        <span aria-hidden className="workspace-hero-pulse" />
        <span
          data-slot="pill"
          className="flex size-22.5 rounded-full bg-[conic-gradient(from_210deg,var(--color-tone-lavender),var(--color-tone-blush),var(--color-tone-butter),var(--color-tone-mint),var(--color-tone-lavender))] p-1"
        >
          <span data-slot="pill" className="bg-card flex flex-1 rounded-full p-1">
            <span
              aria-hidden
              data-slot="pill"
              className="from-tone-lavender to-tone-blush text-foreground flex flex-1 items-center justify-center rounded-full bg-linear-135 text-2xl font-bold"
            >
              {heroTextOf(connection, firstName)}
            </span>
          </span>
        </span>
        <span
          aria-hidden
          data-slot="pill"
          className={`border-card text-background absolute end-0.5 bottom-1 flex size-7.5 items-center justify-center rounded-full border-2 ${connection ? 'bg-switch-on' : 'bg-brand'}`}
        >
          {connection ? <Check className="size-3.5" /> : <User className="size-3.5" />}
        </span>
      </span>
      <p className="text-muted-foreground mt-3 font-mono text-[0.65625rem] font-medium tracking-[.08em] uppercase">
        {connection ? t(KEYS.workspace.tagConnected) : t(KEYS.workspace.tagReady)}
      </p>
      {editing ? (
        <div className="mt-3 flex w-full gap-2 text-start">
          <input
            ref={inputRef}
            type="text"
            value={draft}
            maxLength={WORKSPACE_NAME_MAX}
            aria-label={t(KEYS.workspace.nameAria)}
            data-testid={IDS.workspaceInput}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={onKeyDown}
            data-slot="input"
            className="bg-card focus-visible:border-ring min-h-13 min-w-0 flex-1 rounded-md border-[1.5px] px-4 text-base font-semibold outline-none"
          />
          <Button
            type="button"
            data-testid={IDS.workspaceSave}
            onClick={save}
            className="min-h-13 rounded-md px-5"
          >
            {t(KEYS.workspace.save)}
          </Button>
        </div>
      ) : (
        <h1
          id="onboarding-step-heading"
          className="font-heading mt-2 text-[clamp(1.625rem,4vw,2rem)] leading-[1.08] font-extrabold tracking-[-0.04em] text-balance"
        >
          <Trans
            t={t}
            i18nKey={KEYS.workspace.h1}
            values={{ name }}
            components={{
              mark: (
                <mark className="bg-tone-butter text-tone-butter-foreground rounded-xs px-1" />
              ),
            }}
          />
          {joined ? null : (
            <button
              ref={pencilRef}
              type="button"
              aria-label={t(KEYS.workspace.renameAria)}
              title={t(KEYS.workspace.rename)}
              data-testid={IDS.workspaceRename}
              onClick={() => {
                setDraft(name);
                setEditing(true);
              }}
              data-slot="button"
              className="bg-card hover:bg-muted focus-visible:outline-ring ms-1.5 inline-flex size-10 items-center justify-center rounded-md border align-middle focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <Pencil aria-hidden className="size-4" />
            </button>
          )}
        </h1>
      )}
      <p className="text-muted-foreground mt-2.5 text-[0.9375rem] leading-normal">
        {sub}
      </p>
      <StepActions>
        <Button
          type="button"
          data-testid={IDS.continue}
          disabled={busy}
          aria-busy={busy}
          onClick={onContinue}
          className="min-h-13 w-full rounded-lg text-[0.9375rem] font-bold"
        >
          {t(KEYS.continue)}
        </Button>
      </StepActions>
    </div>
  );
}
