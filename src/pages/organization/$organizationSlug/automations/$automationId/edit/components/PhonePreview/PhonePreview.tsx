import { useEffect, useRef } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { PauseGlyph, Play } from '@/shared/icons/index.ts';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import type { BuilderValues } from '../../edit.contracts.ts';
import {
  previewFocusOf,
  type PreviewSurface,
  type SourceKind,
  sourceKindOf,
  surfaceOfStage,
  surfacesOf,
} from '../../edit.preview.ts';
import type { BuilderStep } from '../../edit.rail.ts';
import type { DryRun } from '../../hooks/useDryRun/index.ts';
import { PhoneFrame } from './PhoneFrame.tsx';
import { PhoneScreen } from './PhoneScreen.tsx';

/**
 * Props for the builder's phone preview: the account handle, the screen on show and the
 * dry run.
 */
export interface PhonePreviewProps {
  handle: string | null;
  /** The screen picked by hover, scroll or a tab. */
  surface: PreviewSurface;
  onSurface: (surface: PreviewSurface) => void;
  dryRun: DryRun;
  /** The section in view or rested on — the phone marks what it drives. */
  focus?: BuilderStep | null;
  className?: string;
}

/**
 * The eyebrow (a green dot, centred, as in the prototype) and the dry-run button at its end.
 * The prototype hides its own "Dry run" button; it is kept here, small, as the only way in.
 */
function PreviewBar({ dryRun }: { dryRun: DryRun }) {
  const { t } = useTranslation(BUILDER_NS);
  const playing = dryRun.playing;
  return (
    <div className="relative flex min-h-8 items-center justify-center">
      <span className="text-muted-foreground inline-flex items-center gap-2 font-mono text-[0.6875rem] tracking-[.08em] uppercase">
        <span
          aria-hidden
          data-slot="pill"
          className="bg-success size-1.75 rounded-full"
        />
        {t(KEYS.preview.eyebrow)}
      </span>
      <Button
        type="button"
        size="sm"
        variant={playing ? 'secondary' : 'outline'}
        data-testid={IDS.dryRun}
        aria-label={t(playing ? KEYS.preview.stopAria : KEYS.preview.playAria)}
        onClick={playing ? dryRun.stop : dryRun.play}
        className="absolute end-0 rounded-sm"
      >
        {playing ? <PauseGlyph aria-hidden /> : <Play aria-hidden />}
        {t(playing ? KEYS.preview.stop : KEYS.preview.play)}
      </Button>
    </div>
  );
}

/** Pure: a screen tab's copy key. */
function tabKey(tab: PreviewSurface, kind: SourceKind) {
  if (tab === 'inbox') return KEYS.preview.inbox;
  if (tab === 'dm') return KEYS.preview.dm;
  return kind === 'story' ? KEYS.preview.story : KEYS.preview.post;
}

interface SurfaceTabsProps {
  surfaces: readonly PreviewSurface[];
  kind: SourceKind;
  current: PreviewSurface;
  onSurface: (surface: PreviewSurface) => void;
}

/** The phone's screen tabs (source / inbox / DM). */
function SurfaceTabs({ surfaces, kind, current, onSurface }: SurfaceTabsProps) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <div
      role="tablist"
      aria-label={t(KEYS.preview.tabsAria)}
      data-slot="segmented"
      className="bg-card flex gap-0.5 self-center rounded-md border p-1"
    >
      {surfaces.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={current === tab}
          data-slot="segment"
          data-testid={IDS.previewTab(tab)}
          onClick={() => onSurface(tab)}
          className={cn(
            'rounded-sm px-4 py-2 text-[0.8125rem] leading-4 font-semibold',
            current === tab
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {t(tabKey(tab, kind))}
        </button>
      ))}
    </div>
  );
}

/**
 * The live phone preview (C-product §2.3 #3–4, #9, #14–15): the source (post or story), the
 * inbox and the DM thread, following the section in view; Play runs the dry run.
 */
export function PhonePreview({
  handle,
  surface,
  onSurface,
  dryRun,
  focus = null,
  className,
}: PhonePreviewProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { control } = useFormContext<BuilderValues>();
  const values = useWatch({ control }) as BuilderValues;
  const kind = sourceKindOf(values.triggerType);
  const surfaces = surfacesOf(values.triggerType);
  // A dry run may visit a screen without a tab (the inbox of a comment trigger).
  let screen: PreviewSurface = surfaces.includes(surface)
    ? surface
    : (surfaces[0] ?? 'dm');
  if (dryRun.stage) screen = surfaceOfStage(dryRun.stage);
  const marked = previewFocusOf(focus, values.triggerType, dryRun.playing);
  const phoneRef = useRef<HTMLDivElement>(null);
  // The marked part scrolls into view inside the phone (H:9294 `pvCur`), smoothly unless the
  // reader asked for less motion; `nearest` keeps the sheet itself where it is.
  useEffect(() => {
    const part = phoneRef.current?.querySelector<HTMLElement>('[data-current]');
    if (!part?.scrollIntoView) return;
    const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    part.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: still ? 'auto' : 'smooth',
    });
  }, [marked, screen]);

  return (
    <aside
      aria-label={t(KEYS.preview.eyebrow)}
      className={cn('flex min-h-0 flex-col gap-3.5', className)}
    >
      <PreviewBar dryRun={dryRun} />
      <SurfaceTabs
        surfaces={surfaces}
        kind={kind}
        current={screen}
        onSurface={onSurface}
      />
      <div ref={phoneRef} className="contents">
        <PhoneFrame stage={dryRun.stage} kind={kind}>
          <PhoneScreen
            screen={screen}
            kind={kind}
            values={values}
            handle={handle}
            stage={dryRun.stage}
            focus={marked}
          />
        </PhoneFrame>
      </div>
    </aside>
  );
}
