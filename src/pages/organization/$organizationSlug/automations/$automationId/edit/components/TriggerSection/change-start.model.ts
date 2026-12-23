import type { TriggerType } from '../../../../shared/automation-contracts.ts';
import { TRIGGER_META } from '../../../../shared/trigger-catalog.ts';
import type { BuilderValues } from '../../edit.contracts.ts';
import { type BuilderStep, railSteps } from '../../edit.rail.ts';

/** The values that belong to a way to start: its target, its words and its link name. */
export type StartBoundValues = Pick<
  BuilderValues,
  | 'targetScope'
  | 'targetMediaId'
  | 'targetStoryId'
  | 'targetStartsAt'
  | 'targetEndsAt'
  | 'keywords'
  | 'refCode'
>;

/** The sections that pick a start's target: the posts ("Someone comments on") or the story. */
const TARGET_STEPS: readonly BuilderStep[] = ['where', 'story'];

/** Pure: the section a trigger picks its target in, or `null` when it has none (any only). */
function targetStepOf(trigger: TriggerType): BuilderStep | null {
  return railSteps(trigger).find((step) => TARGET_STEPS.includes(step)) ?? null;
}

/**
 * Pure: the start-bound values after "Change" moves the automation to `next` (D13, #48), with
 * what the new start cannot use cleared — values that would otherwise stay hidden, be saved and
 * block go-live. The target (scope, post or story id, dates) is kept only when the new start
 * is the same or picks it in the same section; otherwise it goes back to "any" with no id and no dates. The
 * keywords go when the new start takes none, and the link name when it is no link / QR code
 * start — kept, it would stay reserved on the account and could block go-live on a field the
 * new start does not show (`ref_code_taken`). The name, the messages and every other step are
 * not start-bound and stay as they are.
 *
 * @remarks
 * The sections come from the rail (`railSteps`) and the words from the trigger catalog
 * (`TRIGGER_META.hasKeywords`), the same rules that show those sections. The hello, public
 * reply and "Hide their comment" switches are not touched here, so changing back keeps them; a save
 * stores each on only for a start that shows it (`toWriteBody`).
 */
export function startBoundValuesFor(
  values: Pick<BuilderValues, 'triggerType'> & StartBoundValues,
  next: TriggerType,
): StartBoundValues {
  const step = targetStepOf(next);
  const keepsTarget =
    next === values.triggerType ||
    (step !== null && step === targetStepOf(values.triggerType));
  return {
    targetScope: keepsTarget ? values.targetScope : 'any',
    targetMediaId: keepsTarget ? values.targetMediaId : '',
    targetStoryId: keepsTarget ? values.targetStoryId : '',
    targetStartsAt: keepsTarget ? values.targetStartsAt : '',
    targetEndsAt: keepsTarget ? values.targetEndsAt : '',
    keywords: TRIGGER_META[next].hasKeywords ? values.keywords : [],
    refCode: railSteps(next).includes('refCode') ? values.refCode : '',
  };
}
