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
  useReadRulesAgain,
  useRenameSegment,
  useRuleCounts,
  useSaveSegment,
} from '../../shared/hooks/useAudienceSegments/index.ts';
import { ALL_SEGMENT, SegmentDropdown, type SegmentOption } from './SegmentDropdown.tsx';
import { SegmentNameDialog } from './SegmentNameDialog.tsx';

/**
 * The segment the rules on screen are: the one picked (or just saved) while the rules are
 * still its rules — two segments may hold the same ones (Round 5 bug 13) — else the first
 * whose rules match.
 */
function activeSegment(
  segments: readonly AudienceSegment[],
  rules: readonly AudienceRule[],
  pickedId: string | null,
): AudienceSegment | null {
  const matching = segments.filter((segment) => sameRules(segment.rules, rules));
  return matching.find((segment) => segment.id === pickedId) ?? matching[0] ?? null;
}

/**
 * The dropdown's options (All + segments, with counts) and which one the rules
 * match. Every number is the count of the list that choice opens (a segment's
 * pick sets the rules to its rules, asked the same way). All and the current
 * rules are always counted; the saved segments only while the menu is `open` —
 * each is one list request, and every contact write would ask them all again.
 */
function useSegmentOptions(
  accountId: string | null,
  search: AudienceSearch,
  rules: readonly AudienceRule[],
  open: boolean,
  pickedId: string | null,
) {
  const { t } = useTranslation(AUDIENCE_NS);
  const segmentsQuery = useAudienceSegments(accountId);
  const segments = useMemo(() => segmentsQuery.data ?? [], [segmentsQuery.data]);
  const ruleSets = useMemo(() => [[], rules], [rules]);
  const counts = useRuleCounts(accountId, search, ruleSets);
  const segmentRuleSets = useMemo(
    () => segments.map((segment) => segment.rules),
    [segments],
  );
  const segmentCounts = useRuleCounts(accountId, search, segmentRuleSets, open);
  const active = activeSegment(segments, rules, pickedId);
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
  canWrite,
  saveOpen = false,
  onSaveOpenChange,
}: {
  accountId: string | null;
  search: AudienceSearch;
  rules: readonly AudienceRule[];
  onRulesChange: (rules: AudienceRule[]) => void;
  canWrite: boolean;
  /** The "Save as segment" dialog asked for from outside (the dashed button under the chips). */
  saveOpen?: boolean;
  onSaveOpenChange?: (open: boolean) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const { segments, options, active, custom, value, customCount } = useSegmentOptions(
    accountId,
    search,
    rules,
    menuOpen,
    pickedId,
  );
  const readRulesAgain = useReadRulesAgain(accountId, search);
  const save = useSaveSegment(accountId);
  const rename = useRenameSegment(accountId);
  const remove = useDeleteSegment(accountId);
  const [ownNaming, setOwnNaming] = useState<'save' | 'rename' | null>(null);
  const naming = ownNaming ?? (saveOpen && canWrite ? 'save' : null);
  const setNaming = (next: 'save' | 'rename' | null) => {
    setOwnNaming(next);
    if (next === null) onSaveOpenChange?.(false);
  };
  const [renaming, setRenaming] = useState<AudienceSegment | null>(null);
  const [deleting, setDeleting] = useState<AudienceSegment | null>(null);

  const writerActive = canWrite ? active : null;

  const askForName = () => setNaming('save');
  const explainViewerSave = () =>
    notify.info(t(AUDIENCE_KEYS.segments.viewerSave), {
      id: AUDIENCE_TOAST_IDS.viewerSave,
    });
  const startSave = canWrite ? askForName : explainViewerSave;
  // The one on screen as the box opened: a teammate may delete it before the name is sent.
  const startRename = (segment: AudienceSegment) => {
    setRenaming(segment);
    setNaming('rename');
  };
  const submitName = async (name: string) => {
    if (naming === 'rename' && renaming)
      await rename.mutateAsync({ id: renaming.id, name });
    else setPickedId((await save.mutateAsync({ name, rules })).id);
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
        onOpenChange={setMenuOpen}
        value={value}
        customLabel={t(AUDIENCE_KEYS.segments.custom)}
        customCount={customCount}
        onPick={(id) => {
          const picked = segments.find((segment) => segment.id === id);
          setPickedId(picked?.id ?? null);
          const pickedRules = picked ? [...picked.rules] : [];
          readRulesAgain(pickedRules);
          onRulesChange(pickedRules);
        }}
        onSave={custom ? startSave : null}
        onRename={writerActive ? () => startRename(writerActive) : null}
        onDelete={writerActive ? () => setDeleting(writerActive) : null}
      />
      <SegmentNameDialog
        mode={naming}
        initialName={naming === 'rename' ? (renaming?.name ?? '') : ''}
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
