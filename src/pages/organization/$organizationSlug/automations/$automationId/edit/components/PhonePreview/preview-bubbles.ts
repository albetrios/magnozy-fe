import type { BuilderValues } from '../../edit.contracts.ts';
import { fillTheirName } from '../../edit.name.ts';
import type { DryStage } from '../../edit.preview.ts';
import { type BuilderStep, railSteps } from '../../edit.rail.ts';

/** One chat bubble of the DM screen. */
export interface Bubble {
  id: string;
  from: 'them' | 'me';
  text: string;
  /** Button labels under the bubble. */
  buttons: string[];
}

const firstOf = (list: readonly string[]) => list.find((item) => item.trim()) ?? '';

/** Pure: what they wrote to start (the first keyword, or the first starter question). */
export function openingWords(values: BuilderValues): string {
  if (values.triggerType === 'starter_question') return firstOf(values.starterQuestions);
  return values.answersAnything ? '' : firstOf(values.keywords);
}

/**
 * Pure: the DM thread the automation would send, in order — their opening (DM triggers), the
 * hello, the follow request, the email and phone questions, then each text message with its
 * link buttons. Parts switched off or empty are left out; `{name}` reads as `theirName` in our
 * texts and buttons, as sent.
 */
export function dmBubbles(
  values: BuilderValues,
  opening: string | null,
  theirName: string,
): Bubble[] {
  const steps = railSteps(values.triggerType);
  const bubbles: Bubble[] = [];
  if (opening) bubbles.push({ id: 'opening', from: 'them', text: opening, buttons: [] });
  if (steps.includes('hello') && values.helloOn && values.helloText.trim()) {
    const buttons = values.helloButtons.map((button) => button.title).filter(Boolean);
    bubbles.push({ id: 'hello', from: 'me', text: values.helloText, buttons });
    // The person taps the hello's first button: their reply shows on their side (prototype).
    const tapped = buttons[0];
    if (tapped)
      bubbles.push({ id: 'hello-tap', from: 'them', text: tapped, buttons: [] });
  }
  if (values.followOn && values.followText.trim()) {
    const buttons = [values.followVisit, values.followConfirm].filter(Boolean);
    bubbles.push({ id: 'follow', from: 'me', text: values.followText, buttons });
  }
  if (values.emailOn && firstOf(values.emailWordings)) {
    bubbles.push({
      id: 'email',
      from: 'me',
      text: firstOf(values.emailWordings),
      buttons: [],
    });
  }
  if (values.phoneOn && firstOf(values.phoneWordings)) {
    bubbles.push({
      id: 'phone',
      from: 'me',
      text: firstOf(values.phoneWordings),
      buttons: [],
    });
  }
  for (const message of values.messages) {
    if (message.kind === 'text' && message.text.trim()) {
      const buttons = message.links.map((link) => link.title);
      bubbles.push({ id: message.id, from: 'me', text: message.text, buttons });
    }
  }
  const filled = (text: string) => fillTheirName(text, theirName);
  return bubbles.map((bubble) =>
    bubble.id === 'opening'
      ? bubble
      : { ...bubble, text: filled(bubble.text), buttons: bubble.buttons.map(filled) },
  );
}

const STEP_OF_BUBBLE: Readonly<Record<string, BuilderStep>> = {
  opening: 'keywords',
  hello: 'hello',
  'hello-tap': 'hello',
  follow: 'follow',
  email: 'collect',
  phone: 'collect',
};

/**
 * Pure: the builder section a DM bubble belongs to, so the phone can mark it while that section
 * is in view (prototype `pvCur`). Any other id is one of the text messages.
 */
export function stepOfBubble(id: string): BuilderStep {
  return STEP_OF_BUBBLE[id] ?? 'messages';
}

/** Pure: which parts a dry-run frame reveals (all of them when not playing). */
export function revealOf(stage: DryStage | null) {
  return {
    comment: stage !== 'post',
    thread:
      stage === null || stage === 'messages' || stage === 'reply' || stage === 'complete',
    typing: stage === 'messages' || stage === 'reply',
    done: stage === 'complete',
  };
}
