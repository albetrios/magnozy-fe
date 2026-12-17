import { type ReactNode, type RefObject, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { MEDIA_QUERIES, useMediaQuery } from '@/shared/hooks/useMediaQuery/index.ts';
import { Eye, Pencil } from '@/shared/icons/index.ts';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import type { PreviewSurface } from '../../edit.preview.ts';
import type { BuilderStep } from '../../edit.rail.ts';
import type { DryRun } from '../../hooks/useDryRun/index.ts';
import { PhonePreview } from '../PhonePreview/index.ts';

/**
 * Props for the builder workspace, which lays out the editor column with the phone
 * preview beside it.
 */
export interface BuilderWorkspaceProps {
  bodyRef: RefObject<HTMLDivElement | null>;
  handle: string | null;
  surface: PreviewSurface;
  onSurface: (surface: PreviewSurface) => void;
  dryRun: DryRun;
  /** The section the phone marks (in view, jumped to or rested on). */
  focus?: BuilderStep | null;
  /** The sheet's header (title, status, actions, step rail) — above the editor column. */
  header?: ReactNode;
  /** The sheet's footer (Close, hint, Save, Go live) — under the editor column. */
  footer?: ReactNode;
  /** The section timeline. */
  children: ReactNode;
}

type Pane = 'edit' | 'preview';

/**
 * The builder's body: the timeline beside the phone preview from 768px (336 / 380 at 900 /
 * 468 at 1000, C-product §2.3 #3–4); below 768 the two share the space behind Edit / Preview
 * tabs (#2).
 */
export function BuilderWorkspace({
  bodyRef,
  handle,
  surface,
  onSurface,
  dryRun,
  focus = null,
  header,
  footer,
  children,
}: BuilderWorkspaceProps) {
  const { t } = useTranslation(BUILDER_NS);
  const wide = useMediaQuery(MEDIA_QUERIES.desktop);
  const [pane, setPane] = useState<Pane>('edit');
  const showEdit = wide || pane === 'edit';
  const showPreview = wide || pane === 'preview';

  const preview = (
    <PhonePreview
      handle={handle}
      surface={surface}
      onSurface={onSurface}
      dryRun={dryRun}
      focus={focus}
      className={cn(
        'bg-tone-lavender/30 w-full flex-none justify-center-safe p-5',
        wide &&
          'border-e p-6 md:w-84 min-[56.25rem]:w-95 min-[62.5rem]:w-117 min-[62.5rem]:px-15',
        // Below 768 the preview pane scrolls a full-height phone (the prototype), not a squeezed one.
        !wide && 'min-h-0 flex-1 overflow-y-auto overscroll-contain',
      )}
    />
  );

  return (
    <div className="flex min-h-0 flex-1">
      {/* From 768px the preview fills the sheet's left side, full height (automation-builder.md › Preview pane). */}
      {wide ? preview : null}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {/* Below 768 the Edit / Preview switch tops the sheet (automation-builder.md › Sheet). */}
        {wide ? null : (
          <div
            role="tablist"
            aria-label={t(KEYS.tabs.aria)}
            className="bg-muted mx-4 mt-3 flex flex-none gap-1 rounded-lg border p-1"
          >
            {(['edit', 'preview'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={pane === tab}
                data-slot="segment"
                data-testid={IDS.tab(tab)}
                onClick={() => setPane(tab)}
                className={cn(
                  'flex h-11 flex-1 items-center justify-center gap-2 rounded-md border border-transparent px-2 text-sm font-bold',
                  pane === tab
                    ? 'bg-background border-foreground shadow-xs'
                    : 'text-muted-foreground',
                )}
              >
                {tab === 'edit' ? (
                  <Pencil aria-hidden className="size-4" />
                ) : (
                  <Eye aria-hidden className="size-4" />
                )}
                {t(tab === 'edit' ? KEYS.tabs.edit : KEYS.tabs.preview)}
              </button>
            ))}
          </div>
        )}
        {/* The Preview tab is the preview alone: the prototype drops the title / Pause / × there. */}
        {showEdit ? header : null}
        <div
          ref={bodyRef}
          hidden={!showEdit}
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 pt-4 pb-16 md:px-6"
        >
          {children}
        </div>
        {!wide && showPreview ? preview : null}
        {footer}
      </div>
    </div>
  );
}
