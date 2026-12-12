import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Pause, Play } from '@/shared/icons/index.ts';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import type { BuilderValues } from '../../edit.contracts.ts';
import {
  type PreviewSurface,
  type SourceKind,
  sourceKindOf,
  surfaceOfStage,
  surfacesOf,
} from '../../edit.preview.ts';
import type { DryRun } from '../../hooks/useDryRun/index.ts';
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
  className?: string;
}

/** The eyebrow and the Play / Stop button. */
function PreviewBar({ dryRun }: { dryRun: DryRun }) {
  const { t } = useTranslation(BUILDER_NS);
  const playing = dryRun.playing;
  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground flex-1 font-mono text-[0.6875rem] tracking-[.08em] uppercase">
        {t(KEYS.preview.eyebrow)}
      </span>
      <Button
        type="button"
        size="sm"
        variant={playing ? 'secondary' : 'default'}
        data-testid={IDS.dryRun}
        aria-label={t(playing ? KEYS.preview.stopAria : KEYS.preview.playAria)}
        onClick={playing ? dryRun.stop : dryRun.play}
      >
        {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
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
      className="bg-muted flex gap-1 rounded-lg p-1"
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
            'flex-1 rounded-md px-2 py-1 text-[0.75rem] font-semibold',
            current === tab ? 'bg-background shadow-xs' : 'text-muted-foreground',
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
  className,
}: PhonePreviewProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { control } = useFormContext<BuilderValues>();
  const values = useWatch({ control }) as BuilderValues;
  const kind = sourceKindOf(values.triggerType);
  const surfaces = surfacesOf(values.triggerType);
  const wanted = dryRun.stage ? surfaceOfStage(dryRun.stage) : surface;
  const screen = surfaces.includes(wanted) ? wanted : 'inbox';

  return (
    <aside
      aria-label={t(KEYS.preview.eyebrow)}
      className={cn('flex min-h-0 flex-col gap-3', className)}
    >
      <PreviewBar dryRun={dryRun} />
      <SurfaceTabs
        surfaces={surfaces}
        kind={kind}
        current={screen}
        onSurface={onSurface}
      />
      <div
        data-slot="phone"
        className="bg-background border-foreground/90 min-h-0 flex-1 overflow-y-auto rounded-4xl border-[6px] p-3"
      >
        <PhoneScreen
          screen={screen}
          kind={kind}
          values={values}
          handle={handle}
          stage={dryRun.stage}
        />
      </div>
    </aside>
  );
}
