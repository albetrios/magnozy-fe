import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { Trash } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TOAST_IDS,
} from '../../audience.constants.ts';
import type { AudienceSearch } from '../../audience.search.ts';
import type { AudienceRule } from '../../shared/audience-filters.ts';
import { type AudienceSegment, sameRules } from '../../shared/audience-segments.ts';
import {
  useAudienceSegments,
  useDeleteSegment,
  useRenameSegment,
  useRuleCounts,
  useSaveSegment,
} from '../../shared/hooks/useAudienceSegments/index.ts';
import { ALL_SEGMENT, SegmentDropdown, type SegmentOption } from './SegmentDropdown.tsx';
import { SegmentNameDialog } from './SegmentNameDialog.tsx';

/** A minute, in ms: the menu's anchor is rounded down to one, so its count keys hold still. */
const MINUTE_MS = 60_000;

/**
 * The dropdown's options (All + segments, with counts) and which one the rules
 * match. Every number is the count of the list that choice opens (a segment's
 * pick sets the rules to its rules, counted back from the same `menuAnchor`).
 * All and the current rules are always counted, from the page's `anchor`; the
 * saved segments only while the menu is `open` — each is one list request, and
 * every contact write would ask them all again.
 */
function useSegmentOptions(
  accountId: string | null,
  search: AudienceSearch,
  rules: readonly AudienceRule[],
  anchors: { anchor: number; menuAnchor: number },
  open: boolean,
) {
  const { anchor, menuAnchor } = anchors;
  const { t } = useTranslation(AUDIENCE_NS);
  const segmentsQuery = useAudienceSegments(accountId);
  const segments = useMemo(() => segmentsQuery.data ?? [], [segmentsQuery.data]);
  const ruleSets = useMemo(() => [[], rules], [rules]);
  const counts = useRuleCounts(accountId, search, ruleSets, anchor);
  const segmentRuleSets = useMemo(
    () => segments.map((segment) => segment.rules),
    [segments],
  );
  const segmentCounts = useRuleCounts(
    accountId,
    search,
    segmentRuleSets,
    menuAnchor,
    open,
  );
  const active = segments.find((segment) => sameRules(segment.rules, rules)) ?? null;
  const options: SegmentOption[] = [
    { id: ALL_SEGMENT, name: t(AUDIENCE_KEYS.segments.all), count: counts[0] ?? null },
    ...segments.map((segment, index) => ({
      id: segment.id,
      name: segment.name,
      // The picked segment is the current rules: their count, even with the menu shut.
      count: (segment === active ? counts[1] : segmentCounts[index]) ?? null,
    })),
  ];
  const custom = active === null && rules.length > 0;
  const value = custom ? '' : (active?.id ?? ALL_SEGMENT);
  const customCount = custom ? (counts[1] ?? null) : null;
  return { segments, options, active, custom, value, customCount };
}

/**
 * The segment dropdown (audience.md › Segment dropdown): "All" plus the saved
 * segments, each with its count. Picking one sets the filter rules to its
 * rules; a custom filter can be saved as a segment, the picked one renamed
 * or deleted (writers). An × clears back to everyone.
 */
export function SegmentMenu({
  accountId,
  search,
  rules,
  onRulesChange,
  anchor,
  canWrite,
  saveOpen = false,
  onSaveOpenChange,
}: {
  accountId: string | null;
  search: AudienceSearch;
  rules: readonly AudienceRule[];
  /** New rules, and — for a picked segment — the time its "last N days" count back from. */
  onRulesChange: (rules: AudienceRule[], anchor?: number) => void;
  /** When the current rules' "last N days" count back from (the page's last rule change). */
  anchor: number;
  canWrite: boolean;
  /** The "Save as segment" dialog asked for from outside (the dashed button under the chips). */
  saveOpen?: boolean;
  onSaveOpenChange?: (open: boolean) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [menuOpen, setMenuOpen] = useState(false);
  // Each opening counts the segments back from now (#50), and a pick applies that same
  // time, so a page left open for hours still opens the list its number counted.
  const [menuAnchor, setMenuAnchor] = useState(anchor);
  const openMenu = (open: boolean) => {
    if (open) setMenuAnchor(Math.floor(Date.now() / MINUTE_MS) * MINUTE_MS);
    setMenuOpen(open);
  };
  const { segments, options, active, custom, value, customCount } = useSegmentOptions(
    accountId,
    search,
    rules,
    { anchor, menuAnchor },
    menuOpen,
  );
  const save = useSaveSegment(accountId);
  const rename = useRenameSegment(accountId);
  const remove = useDeleteSegment(accountId);
  const [ownNaming, setOwnNaming] = useState<'save' | 'rename' | null>(null);
  const naming = ownNaming ?? (saveOpen && canWrite ? 'save' : null);
  const setNaming = (next: 'save' | 'rename' | null) => {
    setOwnNaming(next);
    if (next === null) onSaveOpenChange?.(false);
  };
  const [deleting, setDeleting] = useState<AudienceSegment | null>(null);

  const writerActive = canWrite ? active : null;

  const askForName = () => setNaming('save');
  const explainViewerSave = () =>
    notify.info(t(AUDIENCE_KEYS.segments.viewerSave), {
      id: AUDIENCE_TOAST_IDS.viewerSave,
    });
  const startSave = canWrite ? askForName : explainViewerSave;
  const submitName = async (name: string) => {
    if (naming === 'rename' && active) await rename.mutateAsync({ id: active.id, name });
    else await save.mutateAsync({ name, rules });
    setNaming(null);
  };

  return (
    <div className="flex min-w-0 items-center max-md:flex-1">
      <SegmentDropdown
        clear={
          value === ALL_SEGMENT
            ? undefined
            : { label: t(AUDIENCE_KEYS.segments.clear), onClick: () => onRulesChange([]) }
        }
        options={options}
        onOpenChange={openMenu}
        value={value}
        customLabel={t(AUDIENCE_KEYS.segments.custom)}
        customCount={customCount}
        onPick={(id) => {
          const picked = segments.find((segment) => segment.id === id);
          onRulesChange(picked ? [...picked.rules] : [], menuAnchor);
        }}
        onSave={custom ? startSave : null}
        onRename={writerActive ? () => setNaming('rename') : null}
        onDelete={writerActive ? () => setDeleting(writerActive) : null}
      />
      <SegmentNameDialog
        mode={naming}
        initialName={naming === 'rename' ? (active?.name ?? '') : ''}
        busy={save.isPending || rename.isPending}
        onOpenChange={(open) => {
          if (!open) setNaming(null);
        }}
        onSubmit={(name) => void submitName(name)}
      />
      <ConfirmDialog
        icon={Trash}
        iconTone="blush"
        open={deleting !== null}
        onOpenChange={(next) => {
          if (!next) setDeleting(null);
        }}
        title={t(AUDIENCE_KEYS.segments.deleteTitle, { name: deleting?.name ?? '' })}
        description={t(AUDIENCE_KEYS.segments.deleteBody)}
        confirmLabel={t(AUDIENCE_KEYS.segments.delete)}
        cancelLabel={t(AUDIENCE_KEYS.segments.keep)}
        destructive
        onConfirm={async () => {
          if (deleting) await remove.mutateAsync(deleting);
          setDeleting(null);
          onRulesChange([]);
        }}
      />
    </div>
  );
}
