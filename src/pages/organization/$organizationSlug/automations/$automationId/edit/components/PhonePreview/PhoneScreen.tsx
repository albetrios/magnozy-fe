import { useTranslation } from 'react-i18next';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import type { BuilderValues } from '../../edit.contracts.ts';
import type { DryStage, PreviewSurface, SourceKind } from '../../edit.preview.ts';
import { dmBubbles, openingWords, revealOf } from './preview-bubbles.ts';
import { DmScreen, InboxScreen, PostScreen, StoryScreen } from './PreviewScreens.tsx';

/**
 * Props for the phone preview's screen: which surface to draw, the trigger's source kind,
 * the form values and the dry-run frame.
 */
export interface PhoneScreenProps {
  screen: PreviewSurface;
  kind: SourceKind;
  values: BuilderValues;
  handle: string | null;
  /** The dry-run frame, or `null` when not playing (everything shows). */
  stage: DryStage | null;
}

interface SourceScreenProps {
  kind: SourceKind;
  values: BuilderValues;
  name: string;
  words: string | null;
  showComment: boolean;
}

/** The post header's line under the handle: the scope, the picked post, or "Pick a post" (H:9299). */
function postLabelOf(values: BuilderValues, t: (key: string) => string): string {
  if (values.targetScope === 'next') return t(KEYS.preview.nextPost);
  if (values.targetScope !== 'specific') return t(KEYS.preview.anyPost);
  return values.targetMediaId || t(KEYS.preview.pickPost);
}

/** The source screen: the post with their comment, or the story with their reply. */
function SourceScreen({ kind, values, name, words, showComment }: SourceScreenProps) {
  const { t } = useTranslation(BUILDER_NS);
  if (kind !== 'post') return <StoryScreen handle={name} words={words} />;
  return (
    <PostScreen
      handle={name}
      postLabel={postLabelOf(values, t)}
      comment={showComment ? words : null}
      reply={values.publicReplyOn ? (values.publicReplies[0] ?? null) : null}
    />
  );
}

/** The phone's current screen, filled from the builder's values. */
export function PhoneScreen({ screen, kind, values, handle, stage }: PhoneScreenProps) {
  const { t } = useTranslation(BUILDER_NS);
  const name = handle ?? t(KEYS.preview.commenter);
  const reveal = revealOf(stage);
  const words = openingWords(values) || null;

  if (screen === 'src') {
    return (
      <SourceScreen
        kind={kind}
        values={values}
        name={name}
        words={words}
        showComment={reveal.comment}
      />
    );
  }

  // The thread opens with their words: a DM, or the comment / story reply that started it.
  const opening = kind ? words : (words ?? t(KEYS.preview.inbox));
  if (screen === 'inbox') {
    return kind ? (
      <InboxScreen
        owner={t(KEYS.preview.commenter)}
        name={name}
        line={t(KEYS.preview.notification, { handle: name })}
      />
    ) : (
      <InboxScreen owner={name} name={t(KEYS.preview.commenter)} line={opening ?? ''} />
    );
  }
  return (
    <DmScreen
      name={t(KEYS.preview.commenter)}
      context={kind}
      tags={values.tags}
      bubbles={reveal.thread ? dmBubbles(values, opening) : []}
      typing={reveal.typing}
      done={reveal.done}
    />
  );
}
