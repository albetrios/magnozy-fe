import { type ReactNode, useRef, useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetTitle,
} from '@/shared/components/BottomSheet/index.ts';
import { useUnsavedChangesGuard } from '@/shared/hooks/useUnsavedChangesGuard/index.ts';

import { displayStatusOf } from '../../../../shared/automation-contracts.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import type { AutomationDetail, BuilderValues } from '../../edit.contracts.ts';
import { type BuilderStep, railSteps } from '../../edit.rail.ts';
import { goLiveIssues } from '../../edit.validation.ts';
import { useBuilderSave } from '../../hooks/useBuilderSave/index.ts';
import { BuilderFooter } from '../BuilderFooter/index.ts';
import { BuilderSections } from '../BuilderSections/index.ts';
import { CopyGuardDialog } from '../CopyGuardDialog/index.ts';
import { StepRail } from '../StepRail/index.ts';
import { BuilderHeader } from './BuilderHeader.tsx';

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
}

/**
 * The builder (L26): a 1040px bottom sheet over the list — header, the jump rail of the
 * trigger's steps (D38), the section timeline and the footer. The first Save creates the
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
  // "Has the window ended" is judged against when the sheet opened; meepzo-be checks again on go-live.
  const [openedAt] = useState(Date.now);

  const { save, saving } = useBuilderSave({
    detail,
    channelAccountId: props.channelAccountId,
    onSaved: (saved, created) => {
      form.reset(saved.values);
      props.onSaved(saved, created);
    },
  });
  const guard = useUnsavedChangesGuard({ when: dirty && canWrite });

  const steps = railSteps(values.triggerType);
  const issues = goLiveIssues(values, openedAt);
  const status = detail
    ? displayStatusOf({ status: detail.status, health: detail.health })
    : 'draft';

  const requestClose = () => {
    if (props.isCopy && !dirty && canWrite) {
      setCopyAsk(true);
      return;
    }
    guard.confirmDiscard(props.onClose);
  };

  const jump = (step: BuilderStep) => {
    bodyRef.current
      ?.querySelector(`[data-step="${step}"]`)
      ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  const first = issues[0];
  const issueText = first ? t(KEYS.issue(first.key), first.params) : null;

  return (
    <FormProvider {...form}>
      <BottomSheet open onOpenChange={(open) => (open ? undefined : requestClose())}>
        <BottomSheetContent
          size="wide"
          data-testid={IDS.sheet}
          aria-describedby={undefined}
          className="h-[min(92dvh,56.25rem)] max-md:h-dvh max-md:max-h-dvh! max-md:rounded-none!"
        >
          <BottomSheetTitle className="sr-only">{t(KEYS.aria)}</BottomSheetTitle>
          <form
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={form.handleSubmit((submitted) => void save(submitted))}
          >
            <fieldset disabled={!canWrite} className="contents">
              <div className="flex-none px-4 pt-3 md:px-6">
                <BuilderHeader status={status} onClose={requestClose} />
                <StepRail
                  steps={steps}
                  current={null}
                  flagged={new Set(issues.map((issue) => issue.step))}
                  onJump={jump}
                />
              </div>
              <BuilderBody bodyRef={bodyRef}>
                <BuilderSections steps={steps} handle={props.handle} now={openedAt} />
              </BuilderBody>
            </fieldset>
            <BuilderFooter
              status={detail?.status ?? 'draft'}
              issue={issueText}
              saving={saving}
              canWrite={canWrite}
              onClose={requestClose}
              onSave={() => void form.handleSubmit((submitted) => void save(submitted))()}
            />
          </form>
        </BottomSheetContent>
      </BottomSheet>
      {guard.guardDialog}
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

function BuilderBody({
  bodyRef,
  children,
}: {
  bodyRef: React.RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  return (
    <div
      ref={bodyRef}
      className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 pt-6 pb-16 md:px-6 md:pt-8"
    >
      {children}
    </div>
  );
}
