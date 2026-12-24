import { useLayoutEffect, useRef, useState } from 'react';
import { type FieldPath, FormProvider, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { atHandle } from '@/shared/api/channel-accounts-contracts.ts';
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetTitle,
} from '@/shared/components/BottomSheet/index.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useChannelAccount } from '@/shared/hooks/useChannelAccounts/index.ts';
import { resetFormInPlace } from '@/shared/hooks/useEditingRecord/index.ts';
import { useNow } from '@/shared/hooks/useNow/index.ts';
import { useUnsavedChangesGuard } from '@/shared/hooks/useUnsavedChangesGuard/index.ts';

import { AUTOMATIONS_NS } from '../../../../automations.constants.ts';
import {
  type DisplayStatus,
  displayStatusOf,
} from '../../../../shared/automation-contracts.ts';
import {
  usePlanLocks,
  useReadPlanLocks,
} from '../../../../shared/hooks/usePlanLocks/index.ts';
import { pausedAccountNote } from '../../../../shared/paused-account.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import type { AutomationDetail, BuilderValues } from '../../edit.contracts.ts';
import { hasHiddenOption, savedWindowOf } from '../../edit.mapping.ts';
import { railSteps } from '../../edit.rail.ts';
import { blocksSave, type BuilderIssue, goLiveIssues } from '../../edit.validation.ts';
import { useBuilderSave } from '../../hooks/useBuilderSave/index.ts';
import { useBuilderView } from '../../hooks/useBuilderView/index.ts';
import { useGoLive } from '../../hooks/useGoLive/index.ts';
import { BuilderFooter } from '../BuilderFooter/index.ts';
import { BuilderSections } from '../BuilderSections/index.ts';
import { BuilderWorkspace } from '../BuilderWorkspace/index.ts';
import { CopyGuardDialog } from '../CopyGuardDialog/index.ts';
import { GoLiveLayer, HeaderStatusButtons, PauseConfirm } from '../GoLive/index.ts';
import { ProblemsCard } from '../ProblemsCard/index.ts';
import { ViewerBanner } from '../ViewerBanner/index.ts';
import { BuilderHeader } from './BuilderHeader.tsx';

/** The problems that are about one text field: Go live focuses it. */
const ISSUE_FIELD: Partial<Record<string, FieldPath<BuilderValues>>> = {
  name: 'name',
  postId: 'targetMediaId',
  storyId: 'targetStoryId',
};

/** Pure: the field the first problem is about, or `undefined` when it is a section's. */
const issueFieldOf = (issue: BuilderIssue | undefined) => issue && ISSUE_FIELD[issue.key];

/** The problems a link button solves: Go live opens the link box of the message they name (#16, #24). */
const LINK_ISSUES: readonly string[] = ['starterLink', 'helloLink', 'followLink'];

/** Pure: the message (from 0) the first problem asks a link for, else `null`. */
const linkAskOf = (issue: BuilderIssue | undefined) =>
  issue?.params?.n && LINK_ISSUES.includes(issue.key) ? issue.params.n - 1 : null;

/**
 * The builder opens with focus on the sheet itself: the prototype shows the name as a plain
 * heading (edit on click), never a ringed field, and its preview/timeline as they load.
 */
function focusSheet(event: Event) {
  const surface = event.currentTarget;
  if (!(surface instanceof HTMLElement)) return;
  event.preventDefault();
  if (!surface.hasAttribute('tabindex')) surface.setAttribute('tabindex', '-1');
  surface.focus({ preventScroll: true });
}

/**
 * The header pill's status (AU-L2, AU-S1): what the list's row says of the saved automation — its
 * saved dates, not the edited ones, and the account's pause; `null` before the first save.
 */
function usePillStatus(detail: AutomationDetail | null): DisplayStatus | null {
  // Its own account: a link may open an automation of another one than the page works on.
  const accountPaused =
    useChannelAccount(detail?.channelAccountId ?? null)?.isPaused === true;
  const now = useNow().getTime();
  if (!detail) return null;
  return displayStatusOf(
    { ...detail, ...savedWindowOf(detail.values) },
    { accountPaused, now },
  );
}

/**
 * What go-live's confirm says while the automation's account is paused (AU-S1) — it answers nobody
 * until the account is resumed; `null` while the account works.
 */
function usePausedNote(
  detail: AutomationDetail | null,
  draftAccountId: string | null,
): string | null {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const account = useChannelAccount(detail?.channelAccountId ?? draftAccountId);
  const canResume = useCan({ permission: 'channel-account:manage' });
  if (!account?.isPaused) return null;
  return pausedAccountNote(t, {
    handle: atHandle(account),
    paused: { accountId: account.id, canResume },
  });
}

/**
 * Props for the automation builder sheet: the saved automation (or a fresh draft), its
 * starting values, the connected account and the caller's write access.
 */
export interface BuilderSheetProps {
  /** The saved automation; `null` for a fresh draft (`…/new/edit?start=`). */
  detail: AutomationDetail | null;
  initialValues: BuilderValues;
  channelAccountId: string | null;
  /** The connected account's handle, shown on the trigger card and in the preview. */
  handle: string | null;
  /** Opened right after Duplicate: closing it untouched asks "Keep this copy?". */
  isCopy: boolean;
  canWrite: boolean;
  onClose: () => void;
  onSaved: (detail: AutomationDetail, created: boolean) => void;
  onDiscardCopy: () => void;
  /** Extra classes on the form — `CONTENT_FADE_IN_CLASS` when it replaced the loading sheet. */
  bodyClassName?: string;
}

/**
 * The builder (L26): a 1040px bottom sheet over the list — header (no jump rail: the prototype
 * hides it), the problems card, the section timeline and the footer. The first Save creates the
 * draft; unsaved edits ask before any exit (the sheet's own and the router's).
 */
export function BuilderSheet(props: BuilderSheetProps) {
  const { detail, initialValues, canWrite } = props;
  const { t } = useTranslation(BUILDER_NS);
  const form = useForm<BuilderValues>({ defaultValues: initialValues });
  // `useWatch`, not `watch()`: the React Compiler cannot memoize around `watch`.
  const values = useWatch({ control: form.control }) as BuilderValues;
  const dirty = form.formState.isDirty;
  const bodyRef = useRef<HTMLDivElement>(null);
  const [copyAsk, setCopyAsk] = useState(false);
  // The footer hint turns red only after a save or go-live was tried (prototype).
  const [tried, setTried] = useState(false);
  // The message (from 0) whose missing link Go live asked for: its link box is open (#16).
  const [linkAsk, setLinkAsk] = useState<number | null>(null);
  // "Has the window ended" is judged against when the sheet opened; magnozy-be checks again on go-live.
  const [openedAt] = useState(Date.now);

  const guard = useUnsavedChangesGuard({ when: dirty && canWrite });
  // Whether an exit asked during the save waits on the guard's prompt (× while "Saving…"): read
  // when the save lands, after the render that asked.
  const exitWaitingRef = useRef(false);
  useLayoutEffect(() => {
    exitWaitingRef.current = guard.isBlocked;
  }, [guard.isBlocked]);
  /** The field go-live's quiet save refused, focused once its confirm has closed. */
  const refusedFieldRef = useRef<FieldPath<BuilderValues> | null>(null);

  const { save, saving } = useBuilderSave({
    detail,
    channelAccountId: props.channelAccountId,
    onSaved: (saved, created, quiet) => {
      resetFormInPlace(form, saved.values);
      // A waiting exit wins: the guard lets it go once the clean form renders, and moving to
      // the saved draft now would put the person who closed back in the builder (D11, #38).
      if (!(quiet || exitWaitingRef.current)) props.onSaved(saved, created);
    },
    setFieldError: form.setError,
    focusField: (name) => form.setFocus(name),
    // Go-live's confirm traps focus and hands it back to Go live as it closes: the field its
    // quiet save refused takes focus after that (`takeFieldFocus`).
    focusFieldAfterConfirm: (name) => {
      refusedFieldRef.current = name;
    },
  });
  /** As go-live's confirm closes: focus the field its quiet save refused, if any. */
  const takeFieldFocus = () => {
    const name = refusedFieldRef.current;
    if (name === null) return false;
    refusedFieldRef.current = null;
    form.setFocus(name);
    return true;
  };

  const steps = railSteps(values.triggerType);
  const view = useBuilderView(bodyRef, values.triggerType);
  const issues = goLiveIssues(values, openedAt, usePlanLocks());
  const first = issues[0];
  const issueText = first ? t(KEYS.issue(first.key), first.params ?? {}) : null;
  const readPlanLocks = useReadPlanLocks();
  const pausedNote = usePausedNote(detail, props.channelAccountId);
  const accountPaused = pausedNote !== null;
  const goLive = useGoLive({
    detail,
    accountPaused,
    name: values.name,
    issues,
    // An option an older save left on where no step shows it is turned off before it goes live
    // (the hello, bug 35; the comment options, bug 37).
    needsSave: dirty || detail === null || hasHiddenOption(detail.values),
    saveQuietly: () => save(form.getValues(), { quiet: true }),
    // A problem of one text field focuses it (the prototype rings the name) instead of scrolling.
    jump: (issue) => {
      setTried(true);
      const field = issueFieldOf(issue);
      if (field) form.setFocus(field);
      else view.jump(issue.step);
      setLinkAsk(linkAskOf(issue));
    },
    recheckLocks: async () => {
      const locks = await readPlanLocks();
      return goLiveIssues(form.getValues(), openedAt, locks);
    },
    onCreated: (saved) => props.onSaved(saved, true),
    onDone: props.onClose,
  });
  const status = usePillStatus(detail);

  const requestClose = () => {
    if (props.isCopy && !dirty && canWrite) {
      setCopyAsk(true);
      return;
    }
    guard.confirmDiscard(props.onClose);
  };

  return (
    <FormProvider {...form}>
      <BottomSheet open onOpenChange={(open) => (open ? undefined : requestClose())}>
        <BottomSheetContent
          size="wide"
          data-testid={IDS.sheet}
          aria-describedby={undefined}
          onOpenAutoFocus={focusSheet}
          className="h-[min(92dvh,56.25rem)] overflow-clip max-md:h-dvh max-md:max-h-dvh! max-md:rounded-none! md:data-[vaul-drawer-direction=bottom]:max-h-[92dvh]"
        >
          {/* `overflow-clip`, not the sheet's `overflow-hidden`: a clipped box is no scroll
              container, so a section scrolled into view moves the timeline, never the whole
              sheet (header off the top, a blank band under the footer). */}
          <BottomSheetTitle className="sr-only">{t(KEYS.aria)}</BottomSheetTitle>
          <form
            className={cn('flex min-h-0 flex-1 flex-col', props.bodyClassName)}
            onSubmit={form.handleSubmit((submitted) => void save(submitted))}
          >
            <BuilderWorkspace
              bodyRef={bodyRef}
              handle={props.handle}
              surface={view.surface}
              onSurface={view.setSurface}
              dryRun={view.dryRun}
              focus={view.focus}
              header={
                <div className="border-border flex-none border-b px-4 pt-3 pb-3 md:px-6 md:pt-1">
                  <BuilderHeader
                    status={status}
                    degraded={status === 'live' && detail?.health === 'degraded'}
                    readOnly={!canWrite}
                    onClose={requestClose}
                    actions={
                      canWrite ? (
                        <HeaderStatusButtons
                          status={detail?.status ?? 'draft'}
                          busy={saving}
                          pausedNote={pausedNote}
                          onGoLive={goLive.request}
                          onPause={() => goLive.setPausing(true)}
                        />
                      ) : null
                    }
                  />
                  {canWrite ? null : <ViewerBanner />}
                  {/* The prototype hides its step rail (`[data-fw-steps]{display:none}`): the
                      header ends at a full-width rule, the timeline is the navigation. */}
                </div>
              }
              footer={
                <BuilderFooter
                  status={detail?.status ?? 'draft'}
                  shownStatus={status ?? 'draft'}
                  issue={issueText}
                  nameMissing={first?.key === 'name'}
                  flagged={tried}
                  saveBlocked={blocksSave(first)}
                  saving={saving}
                  canWrite={canWrite}
                  onClose={requestClose}
                  onSave={() => {
                    setTried(true);
                    void form.handleSubmit((submitted) => void save(submitted))();
                  }}
                  onGoLive={goLive.request}
                />
              }
            >
              <ProblemsCard
                automation={detail && { ...detail, name: detail.values.name }}
                canFix={canWrite}
                onChoosePost={() => view.jump('where')}
                onEditMessage={() => view.jump('messages')}
              />
              <fieldset disabled={!canWrite} className="contents">
                <BuilderSections
                  steps={steps}
                  handle={props.handle}
                  now={openedAt}
                  refLink={detail && { name: detail.values.refCode, url: detail.linkUrl }}
                  linkAsk={linkAsk}
                  onLinkAskDone={() => setLinkAsk(null)}
                  onHover={view.hoverStep}
                />
              </fieldset>
            </BuilderWorkspace>
          </form>
        </BottomSheetContent>
      </BottomSheet>
      {guard.guardDialog}
      <GoLiveLayer
        name={values.name}
        pausedNote={pausedNote}
        asking={goLive.asking}
        onAskingChange={goLive.setAsking}
        onConfirm={goLive.confirm}
        celebrating={goLive.celebrating}
        onCelebrated={goLive.finish}
        takeFocusOnClose={takeFieldFocus}
      />
      <PauseConfirm
        open={goLive.pausing}
        accountPaused={accountPaused}
        name={values.name}
        onOpenChange={goLive.setPausing}
        onConfirm={goLive.pause}
      />
      <CopyGuardDialog
        open={copyAsk}
        name={values.name}
        onCancel={() => setCopyAsk(false)}
        onKeep={() => {
          setCopyAsk(false);
          props.onClose();
        }}
        onDiscard={() => {
          setCopyAsk(false);
          props.onDiscardCopy();
        }}
      />
    </FormProvider>
  );
}
