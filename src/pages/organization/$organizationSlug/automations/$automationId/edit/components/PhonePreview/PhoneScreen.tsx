import { useTranslation } from 'react-i18next';

import { usePickedMedia } from '../../../../shared/hooks/usePickableMedia/index.ts';
import { hasPublicReplyStep } from '../../../../shared/trigger-catalog.ts';
import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import type { BuilderValues } from '../../edit.contracts.ts';
import { fillTheirName } from '../../edit.name.ts';
import type { DryStage, PreviewSurface, SourceKind } from '../../edit.preview.ts';
import type { BuilderStep } from '../../edit.rail.ts';
import { mediaIdOf } from '../../edit.validation.ts';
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
  /** The section the phone marks (`previewFocusOf`); none while a dry run plays. */
  focus?: BuilderStep | null;
}

interface SourceScreenProps {
  kind: SourceKind;
  values: BuilderValues;
  name: string;
  words: string | null;
  showComment: boolean;
  focus: BuilderStep | null;
}

/** The post header's line under the handle: the scope, the picked post, or "Pick a post" (H:9299);
 * nothing for a stored scope the builder does not offer (#17). */
function postLabelOf(values: BuilderValues, t: (key: string) => string): string {
  if (values.targetScope === 'next') return t(KEYS.preview.nextPost);
  if (values.targetScope === 'any' || values.targetScope === 'between') {
    return t(KEYS.preview.anyPost);
  }
  if (values.targetScope !== 'specific') return '';
  return mediaIdOf(values.targetMediaId) || t(KEYS.preview.pickPost);
}

/** The picked post or story behind the source screen (`null` until loaded or when none). */
function usePickedSource(kind: SourceKind, values: BuilderValues) {
  const specific = values.targetScope === 'specific';
  const isPost = kind === 'post';
  return {
    post: usePickedMedia(
      'media',
      specific && isPost ? mediaIdOf(values.targetMediaId) : '',
    ),
    story: usePickedMedia(
      'stories',
      specific && !isPost ? mediaIdOf(values.targetStoryId) : '',
    ),
  };
}

/** The source screen: the post with their comment, or the story with their reply. */
function SourceScreen({
  kind,
  values,
  name,
  words,
  showComment,
  focus,
}: SourceScreenProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { post, story } = usePickedSource(kind, values);
  const reply =
    values.publicReplyOn && hasPublicReplyStep(values.triggerType)
      ? values.publicReplies[0]
      : undefined;
  if (kind !== 'post') {
    return (
      <StoryScreen
        picture={story?.picture ?? null}
        handle={name}
        words={words ?? t(KEYS.preview.sampleStoryReply)}
        focus={focus}
      />
    );
  }
  // Their comment: the first keyword in quotes, or a sample line before any is set (H:8645).
  const comment = words
    ? t(KEYS.preview.quoted, { words })
    : t(KEYS.preview.sampleComment);
  return (
    <PostScreen
      picture={post?.picture ?? null}
      media={post}
      handle={name}
      postLabel={post?.caption?.split('\n')[0] ?? postLabelOf(values, t)}
      focus={focus}
      comment={showComment ? comment : null}
      reply={reply ? fillTheirName(reply, t(KEYS.preview.theirName)) : null}
      mention={values.mentionOn}
    />
  );
}

/** The phone's current screen, filled from the builder's values. */
export function PhoneScreen({
  screen,
  kind,
  values,
  handle,
  stage,
  focus = null,
}: PhoneScreenProps) {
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
        focus={focus}
      />
    );
  }

  // The thread opens with their words: a DM, or the comment / story reply that started it.
  const opening = kind ? words : (words ?? t(KEYS.preview.sampleKeyword));
  if (screen === 'inbox') {
    return kind ? (
      <InboxScreen
        owner={t(KEYS.preview.commenter)}
        name={name}
        line={t(KEYS.preview.notification, { handle: name })}
      />
    ) : (
      <InboxScreen
        owner={name}
        name={t(KEYS.preview.commenter)}
        // The new row reads "<their keyword> · now" (H:3726, "pricing" before one is set).
        line={t(KEYS.preview.inboxLine, {
          words: words ?? t(KEYS.preview.sampleKeyword),
        })}
        marked={focus === 'keywords'}
      />
    );
  }
  return (
    <DmScreen
      name={t(KEYS.preview.commenter)}
      context={kind}
      tags={values.tags}
      bubbles={reveal.thread ? dmBubbles(values, opening, t(KEYS.preview.theirName)) : []}
      typing={reveal.typing}
      done={reveal.done}
      focus={focus}
    />
  );
}
