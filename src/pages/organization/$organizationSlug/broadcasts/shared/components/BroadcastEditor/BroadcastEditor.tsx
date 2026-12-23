import { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { viewerTimeZone } from '@/lib/i18n/viewer-time-zone.ts';
import { cn } from '@/lib/utils.ts';
import { appToday } from '@/shared/api/app/app-time.ts';
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetContent,
} from '@/shared/components/BottomSheet/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { useNow } from '@/shared/hooks/useNow/index.ts';
import { useUnsavedChangesGuard } from '@/shared/hooks/useUnsavedChangesGuard/index.ts';
import { notify } from '@/shared/notify/index.ts';

import { BROADCASTS_NS } from '../../../broadcasts.constants.ts';
import {
  canSaveDraft,
  type EditorErrors,
  editorErrors,
  type EditorMessage,
  type EditorValues,
  messageCardErrorsOf,
} from '../../broadcast-editor-model.ts';
import { tagsTree, WHOLE_AUDIENCE } from '../../broadcast-status.ts';
import { type AudienceSelection, segmentSelection } from '../../broadcasts-api.ts';
import type { AudienceCount, Broadcast, Segment } from '../../broadcasts-contracts.ts';
import {
  useAudienceCount,
  useSaveBroadcast,
  useSegmentCounts,
} from '../../hooks/useBroadcastEditor/index.ts';
import { useContactTags, useSegments } from '../../hooks/useBroadcasts/index.ts';
import { AudienceStep } from './AudienceStep.tsx';
import { canSendOf, errorMessages, footerHint, missingTooltip } from './editor-copy.ts';
import { EditorFooter } from './EditorFooter.tsx';
import { EditorHeader, type EditorMode, EditorModeSwitch } from './EditorHeader.tsx';
import { EDITOR_SHEET_CLASS } from './EditorLoadingSheet.tsx';
import { EditorPreview } from './EditorPreview.tsx';
import { MessagesStep } from './MessagesStep.tsx';
import { SendConfirm } from './SendConfirm.tsx';
import { SummaryStep } from './SummaryStep.tsx';
import { TimingStep } from './TimingStep.tsx';

/** The whole audience, as a stable selection (the "Whole audience" card's count). */
const WHOLE_SELECTION: AudienceSelection = { conditions: WHOLE_AUDIENCE };

/** The audience to count for the values, or `null` while nothing is picked. */
function selectionOf({
  audience,
  segmentId,
  tags,
  savedConditions,
}: Pick<
  EditorValues,
  'audience' | 'segmentId' | 'tags' | 'savedConditions'
>): AudienceSelection | null {
  if (audience === 'segment') return segmentId ? segmentSelection(segmentId) : null;
  if (audience === 'tags') return tags.length > 0 ? { conditions: tagsTree(tags) } : null;
  if (audience === 'saved')
    return savedConditions ? { conditions: savedConditions } : null;
  return { conditions: WHOLE_AUDIENCE };
}

/** The people a count holds once it is done, else `null`. */
const matchedOf = (count: AudienceCount | undefined) =>
  count && !count.is_counting ? count.matched : null;

/**
 * The audience counts the editor shows: the picked audience's (`count`), and the whole audience's,
 * the saved audience's and each segment's for their cards. The saved card's is the same query as
 * `count` while it is picked.
 */
function useEditorCounts(
  accountId: string | null,
  values: EditorValues,
  segments: readonly Segment[],
) {
  const { audience, segmentId, tags, savedConditions } = values;
  const selection = useMemo(
    () => selectionOf({ audience, segmentId, tags, savedConditions }),
    [audience, segmentId, tags, savedConditions],
  );
  const savedSelection = useMemo(
    () => selectionOf({ audience: 'saved', segmentId: '', tags: [], savedConditions }),
    [savedConditions],
  );
  const count = useAudienceCount(accountId, selection).data;
  const wholeCount = useAudienceCount(accountId, WHOLE_SELECTION).data;
  const savedCount = useAudienceCount(accountId, savedSelection).data;
  const segmentCounts = useSegmentCounts(
    accountId,
    segments.map((segment) => segment.id),
  );
  return {
    count,
    wholeCount: matchedOf(wholeCount),
    savedCount: matchedOf(savedCount),
    segmentCounts,
  };
}

/**
 * The errors on show: each once its fields changed from their opening
 * values, or all after a failed submit (broadcast-editor.md › Error display).
 */
function shownErrors(
  errors: EditorErrors,
  touched: (...keys: (keyof EditorValues)[]) => boolean,
): EditorErrors {
  const shown: EditorErrors = {};
  if (errors.name && touched('name')) shown.name = errors.name;
  if (errors.audience && touched('audience', 'tags', 'segmentId')) {
    shown.audience = errors.audience;
  }
  if (touched('messages')) {
    if (errors.message) shown.message = errors.message;
    if (errors.messageLength) shown.messageLength = errors.messageLength;
    if (errors.link) shown.link = errors.link;
  }
  if (errors.when && touched('timing', 'date', 'time')) shown.when = errors.when;
  return shown;
}

/** The step an error belongs to — the one a failed submit scrolls to. */
function stepOf(errors: EditorErrors): string | null {
  if (errors.audience) return 'broadcast-audience';
  if (errors.message || errors.messageLength || errors.link) return 'broadcast-messages';
  if (errors.when) return 'broadcast-timing';
  return null;
}

/** A server refusal shown under a card, with the card as it was when refused. */
interface CardRefusal {
  message: string;
  card: EditorMessage;
}

/** Whether a card still holds what the server refused (its line clears once it changes). */
const sameCard = (left: EditorMessage | undefined, right: EditorMessage) =>
  left !== undefined &&
  left.text === right.text &&
  left.waitMinutes === right.waitMinutes &&
  left.image?.url === right.image?.url &&
  JSON.stringify(left.buttons) === JSON.stringify(right.buttons);

/**
 * magnozy-be's refusal of a save, per card: it names the stored message it refused
 * (`body.messages.N.text`), so its line goes under that card — not only the toast's "fix the
 * problems listed" (Round 2 #1) — until the card changes.
 */
function useCardRefusals() {
  const [refusals, setRefusals] = useState<ReadonlyMap<number, CardRefusal>>(new Map());
  return {
    record: (error: unknown, values: EditorValues) => {
      const byCard = [...messageCardErrorsOf(error, values)].flatMap(
        ([index, message]) => {
          const card = values.messages[index];
          return card ? [[index, { message, card }] as const] : [];
        },
      );
      setRefusals(new Map(byCard));
    },
    errorsOf: (messages: readonly EditorMessage[]) =>
      messages.map((card, index) => {
        const refusal = refusals.get(index);
        return refusal && sameCard(card, refusal.card) ? refusal.message : null;
      }),
  };
}

/**
 * The broadcast editor (broadcast-editor.md): a wide bottom sheet — full
 * screen on phones, with an Edit / Preview switch — holding the live DM
 * preview beside a form of four steps: who gets it, the messages (up to
 * 3, https-only links), when it goes out, and the summary with its reach
 * notes. Save draft keeps it; Send now / Schedule confirms, saves and sends.
 * Closing with changes asks first. When the scheduled broadcast it edits starts (#17) or
 * is cancelled or replaced, the footer says so and only Save draft is left.
 */
export function BroadcastEditor({
  original,
  initial,
  accountId,
  handle,
  onClose,
  testId,
  bodyClassName,
}: {
  /** The route's page root id (its manifest's `testId`). */
  testId: string;
  /** Extra classes on the body — `CONTENT_FADE_IN_CLASS` when it replaced `EditorLoadingSheet`. */
  bodyClassName?: string;
  /** The broadcast being edited; `null` for a new one. */
  original: Broadcast | null;
  initial: EditorValues;
  accountId: string | null;
  handle: string;
  onClose: () => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber, prefs } = useLocaleFormat();
  const timeZone = viewerTimeZone(prefs.timeZone);
  const now = useNow();
  const form = useForm<EditorValues>({ defaultValues: initial });
  const watched = useWatch({ control: form.control });
  const values = { ...initial, ...watched } as EditorValues;
  const { dirtyFields, isDirty } = form.formState;
  const [submitted, setSubmitted] = useState(false);
  const [mode, setMode] = useState<EditorMode>('edit');
  const [confirming, setConfirming] = useState(false);
  const [closing, setClosing] = useState(false);
  const refusals = useCardRefusals();
  const segments = useSegments(accountId).data ?? [];
  const tags = useContactTags(accountId).data ?? [];
  const { count, wholeCount, savedCount, segmentCounts } = useEditorCounts(
    accountId,
    values,
    segments,
  );
  const save = useSaveBroadcast(accountId, original);
  const [openedAsDraft] = useState(original?.status === 'draft');
  const guard = useUnsavedChangesGuard({ when: isDirty && !closing });
  useEffect(() => {
    if (closing) onClose();
  }, [closing, onClose]);

  const errors = editorErrors(values, now.getTime(), timeZone);
  const shown = shownErrors(
    errors,
    (...keys) => submitted || keys.some((key) => Boolean(dirtyFields[key])),
  );
  const shownMessages = errorMessages(t, shown);
  const sectionError = (part: EditorErrors) => errorMessages(t, part)[0] ?? null;
  const change = (partial: Partial<EditorValues>) => {
    for (const [key, value] of Object.entries(partial)) {
      form.setValue(key as keyof EditorValues, value as never, { shouldDirty: true });
    }
  };
  const fail = (failing: EditorErrors) => {
    setSubmitted(true);
    const first = errorMessages(t, failing)[0];
    if (first) notify.error(first);
    if (failing.name) form.setFocus('name');
    else
      document.getElementById(stepOf(failing) ?? '')?.scrollIntoView({ block: 'start' });
  };
  const run = async (intent: 'draft' | 'send') => {
    try {
      await save.mutateAsync({ values, intent });
    } catch (error) {
      refusals.record(error, values);
      throw error;
    }
    setClosing(true);
  };
  // The page keeps the editor open when the broadcast starts (#17) or is cancelled under it.
  // The page reads the broadcast again; the hook's copy of its own send is as it was then.
  const stands = save.landed === undefined || save.landed?.id === original?.id;
  const standing = {
    original: stands ? original : (save.landed ?? null),
    openedAsDraft: openedAsDraft && save.landed === undefined,
    isUnanswered: save.isUnanswered,
  };
  const canSend = canSendOf(standing);
  const idleHint = footerHint({
    t,
    named: values.name.trim() !== '',
    ...standing,
    count,
    formatNumber,
  });
  const busy = save.isPending ? (save.variables?.intent ?? null) : null;
  const ready = Object.keys(errors).length === 0;
  const requestClose = () => guard.confirmDiscard(onClose);
  const saveDraft = () => {
    if (canSaveDraft(errors)) void run('draft').catch(() => undefined);
    else
      fail({
        ...(errors.name ? { name: errors.name } : {}),
        ...(errors.messageLength ? { messageLength: errors.messageLength } : {}),
        ...(errors.link ? { link: errors.link } : {}),
      });
  };
  const submit = () => {
    if (ready) setConfirming(true);
    else fail(errors);
  };

  return (
    <BottomSheet
      open
      onOpenChange={(open) => {
        if (!open) requestClose();
      }}
    >
      <BottomSheetContent
        size="wide"
        fullScreenOnPhone
        aria-describedby={undefined}
        // No field grabs focus (and selects its text) on open; the sheet itself holds it.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement | null)?.focus({ preventScroll: true });
        }}
        data-testid={testId}
        className={EDITOR_SHEET_CLASS}
      >
        <EditorModeSwitch mode={mode} onChange={setMode} />
        <div className={cn('flex min-h-0 flex-1', bodyClassName)}>
          <EditorPreview
            messages={values.messages}
            className={cn(
              'w-[29.375rem] flex-none max-lg:w-80 max-md:hidden',
              mode === 'preview' && 'max-md:flex max-md:w-full',
            )}
          />
          <div
            className={cn(
              'flex min-w-0 flex-1 flex-col',
              mode === 'preview' && 'max-md:hidden',
            )}
          >
            <EditorHeader
              name={values.name}
              nameField={form.register('name')}
              nameError={sectionError({ name: shown.name })}
              onClose={requestClose}
            />
            <BottomSheetBody className="pt-5 md:px-6">
              <AudienceStep
                values={values}
                onChange={change}
                tags={tags}
                segments={segments}
                segmentCounts={segmentCounts}
                wholeCount={wholeCount}
                savedCount={savedCount}
                count={count}
                handle={handle}
                error={sectionError({ audience: shown.audience })}
              />
              <MessagesStep
                messages={values.messages}
                aiContext={{ accountId, broadcastName: values.name }}
                onChange={(messages) => change({ messages })}
                cardErrors={refusals.errorsOf(values.messages)}
                error={sectionError({
                  message: shown.message,
                  messageLength: shown.messageLength,
                  link: shown.link,
                })}
              />
              <TimingStep
                values={values}
                onChange={change}
                today={appToday(now, timeZone)}
                error={sectionError({ when: shown.when })}
              />
              <SummaryStep
                values={values}
                count={count}
                segments={segments}
                handle={handle}
              />
            </BottomSheetBody>
            <EditorFooter
              // The footer keeps its calm hint while the steps show their own errors;
              // only a failed Save / Send puts the first error here, in red (prototype).
              hint={(submitted ? shownMessages[0] : undefined) ?? idleHint}
              hintIsError={submitted && shownMessages.length > 0}
              timing={values.timing}
              ready={ready}
              missing={missingTooltip(t, errors)}
              busy={busy}
              canSend={canSend}
              onSaveDraft={saveDraft}
              onSubmit={submit}
            />
          </div>
        </div>
        <SendConfirm
          open={confirming}
          onOpenChange={setConfirming}
          values={values}
          count={count}
          accountId={accountId}
          onConfirm={() => run('send')}
        />
        {guard.guardDialog}
      </BottomSheetContent>
    </BottomSheet>
  );
}
