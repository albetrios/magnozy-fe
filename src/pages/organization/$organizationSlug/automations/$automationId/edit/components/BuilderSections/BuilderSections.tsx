import { Fragment, type ReactNode } from 'react';

import type { BuilderStep } from '../../edit.rail.ts';
import { CollectSection } from '../CollectSection/index.ts';
import { FollowSection } from '../FollowSection/index.ts';
import { HelloSection } from '../HelloSection/index.ts';
import { KeywordsSection } from '../KeywordsSection/index.ts';
import { MessagesSection } from '../MessagesSection/index.ts';
import { PublicReplySection } from '../PublicReplySection/index.ts';
import { QuestionsSection } from '../QuestionsSection/index.ts';
import { RefCodeSection, type SavedRefLink } from '../RefCodeSection/index.ts';
import { StorySection } from '../StorySection/index.ts';
import { TagsSection } from '../TagsSection/index.ts';
import { TriggerSection } from '../TriggerSection/index.ts';
import { WhereSection } from '../WhereSection/index.ts';
import { WindowSection } from '../WindowSection/index.ts';

/**
 * Props for the builder's section list: the steps to render, the account handle and the
 * hover hand-off to the preview.
 */
export interface BuilderSectionsProps {
  steps: readonly BuilderStep[];
  handle: string | null;
  /** When the sheet opened — the date window's "already ended" check. */
  now: number;
  /** The saved name and finished link of a link / QR code start; none on a fresh draft. */
  refLink?: SavedRefLink | null;
  /** The message (from 0) go-live asks a link for, and the hand-back once its box closed (#16). */
  linkAsk?: number | null;
  onLinkAskDone?: () => void;
  onHover?: (step: BuilderStep | 'trigger') => void;
}

type Hover = BuilderSectionsProps['onHover'];

/** What a section takes besides the hover: the window row, the saved link or the link asked for. */
interface SectionExtras extends Pick<
  BuilderSectionsProps,
  'refLink' | 'linkAsk' | 'onLinkAskDone'
> {
  extra?: ReactNode;
}

const SECTION: Record<BuilderStep, (onHover: Hover, extras: SectionExtras) => ReactNode> =
  {
    where: (onHover) => <WhereSection onHover={onHover} />,
    story: (onHover) => <StorySection onHover={onHover} />,
    keywords: (onHover, { extra }) => <KeywordsSection onHover={onHover} extra={extra} />,
    questions: (onHover) => <QuestionsSection onHover={onHover} />,
    refCode: (onHover, { refLink }) => (
      <RefCodeSection saved={refLink} onHover={onHover} />
    ),
    publicReply: (onHover) => <PublicReplySection onHover={onHover} />,
    hello: (onHover) => <HelloSection onHover={onHover} />,
    follow: (onHover) => <FollowSection onHover={onHover} />,
    collect: (onHover) => <CollectSection onHover={onHover} />,
    messages: (onHover, { linkAsk, onLinkAskDone }) => (
      <MessagesSection
        onHover={onHover}
        linkAsk={linkAsk}
        onLinkAskDone={onLinkAskDone}
      />
    ),
    tags: (onHover) => <TagsSection onHover={onHover} />,
  };

/** The steps the date window row follows — the "who / which words" part of the start. */
const WINDOW_AFTER: readonly BuilderStep[] = [
  'where',
  'story',
  'keywords',
  'questions',
  'refCode',
];

/**
 * The timeline: the trigger card, then one section per rail step (D38). The date window row
 * sits after the last start-detail step (after the keywords, as in the prototype), or right
 * after the trigger when the start has none.
 */
export function BuilderSections({
  steps,
  handle,
  now,
  refLink,
  linkAsk,
  onLinkAskDone,
  onHover,
}: BuilderSectionsProps) {
  const anchor = steps.filter((step) => WINDOW_AFTER.includes(step)).at(-1);
  const windowRow = <WindowSection now={now} />;
  // After the keywords the window is a row inside that step, as in the prototype (`jSched.inKw`).
  const inKeywords = anchor === 'keywords';
  return (
    <div>
      <TriggerSection handle={handle} onHover={onHover} />
      {anchor ? null : windowRow}
      {steps.map((step) => (
        <Fragment key={step}>
          {step === 'keywords' && inKeywords
            ? SECTION.keywords(onHover, { extra: <WindowSection now={now} inline /> })
            : SECTION[step](onHover, { refLink, linkAsk, onLinkAskDone })}
          {step === anchor && !inKeywords ? windowRow : null}
        </Fragment>
      ))}
    </div>
  );
}
