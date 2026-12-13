import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Trash, X } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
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

/** The dropdown's options (All + segments, with counts) and which one the rules match. */
function useSegmentOptions(
  accountId: string | null,
  search: AudienceSearch,
  rules: readonly AudienceRule[],
  anchor: number,
) {
  const { t } = useTranslation(AUDIENCE_NS);
  const segmentsQuery = useAudienceSegments(accountId);
  const segments = useMemo(() => segmentsQuery.data ?? [], [segmentsQuery.data]);
  const ruleSets = useMemo(
    () => [[], ...segments.map((segment) => segment.rules), rules],
    [segments, rules],
  );
  const counts = useRuleCounts(accountId, search, ruleSets, anchor);
  const options: SegmentOption[] = [
    { id: ALL_SEGMENT, name: t(AUDIENCE_KEYS.segments.all), count: counts[0] ?? null },
    ...segments.map((segment, index) => ({
      id: segment.id,
      name: segment.name,
      count: counts[index + 1] ?? null,
    })),
  ];
  const active = segments.find((segment) => sameRules(segment.rules, rules)) ?? null;
  const custom = active === null && rules.length > 0;
  const value = custom ? '' : (active?.id ?? ALL_SEGMENT);
  const customCount = custom ? (counts[segments.length + 1] ?? null) : null;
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
  onRulesChange: (rules: AudienceRule[]) => void;
  anchor: number;
  canWrite: boolean;
  /** The "Save as segment" dialog asked for from outside (the dashed button under the chips). */
  saveOpen?: boolean;
  onSaveOpenChange?: (open: boolean) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const { segments, options, active, custom, value, customCount } = useSegmentOptions(
    accountId,
    search,
    rules,
    anchor,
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

  const startSave = () => {
    if (canWrite) setNaming('save');
    else notify.info(t(AUDIENCE_KEYS.segments.viewerSave));
  };
  const submitName = async (name: string) => {
    if (naming === 'rename' && active) await rename.mutateAsync({ id: active.id, name });
    else await save.mutateAsync({ name, rules });
    setNaming(null);
  };

  return (
    <div className="flex min-w-0 items-center max-md:flex-1">
      <SegmentDropdown
        joined={value !== ALL_SEGMENT}
        options={options}
        value={value}
        customLabel={t(AUDIENCE_KEYS.segments.custom)}
        customCount={customCount}
        onPick={(id) => {
          const picked = segments.find((segment) => segment.id === id);
          onRulesChange(picked ? [...picked.rules] : []);
        }}
        onSave={custom ? startSave : null}
        onRename={writerActive ? () => setNaming('rename') : null}
        onDelete={writerActive ? () => setDeleting(writerActive) : null}
      />
      {value === ALL_SEGMENT ? null : (
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="min-h-10 rounded-s-none rounded-e-xl border-s-0"
          aria-label={t(AUDIENCE_KEYS.segments.clear)}
          title={t(AUDIENCE_KEYS.segments.clear)}
          data-testid={AUDIENCE_TEST_IDS.segmentClear}
          onClick={() => onRulesChange([])}
        >
          <X aria-hidden />
        </Button>
      )}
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
