import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { ChevronDown } from '@/shared/icons/index.ts';

import { effectiveTagColor, TAG_SWATCHES, TAG_TONES } from '../../../shared/tag-tones.ts';
import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
  audienceTagTestId,
} from '../../audience.constants.ts';
import {
  type ContactTag,
  TAG_MAX_CHARACTERS,
  type TagColor,
} from '../../shared/audience-contracts.ts';
import { normalizeTag } from '../../shared/audience-tags.ts';
import { TagChip } from '../../shared/components/TagChip/index.ts';

const KEYS = AUDIENCE_KEYS.tags;

/** What a row can ask for. */
export interface TagRowActions {
  onRecolour: (tag: ContactTag, color: TagColor) => void;
  /** `joined`: the other tags that have this name already, which the rename joins. */
  onRename: (tag: ContactTag, name: string, joined: readonly ContactTag[]) => void;
  onMerge: (from: ContactTag, into: ContactTag) => void;
  onDelete: (tag: ContactTag) => void;
  /** A change is being chosen: read again which segments use the tags. */
  onChoosing: () => void;
}

/**
 * One tag of Manage tags (audience.md › Manage tags row): the chip in its
 * colour with its count, "{N} people", the five swatches with the current one
 * ringed (right on desktop, their own row on phones), then Rename, Merge into…
 * and Delete as bordered buttons (right-aligned on desktop, three equal columns
 * on phones). A viewer sees the row only. A tag without a catalog id changes through the contacts'
 * bulk tag job (useAudience).
 */
export function TagRow({
  tag,
  others,
  usedByOf,
  canWrite,
  actions,
}: {
  tag: ContactTag;
  /** The tags it can merge into. */
  others: readonly ContactTag[];
  /** The saved segments that use any of the tags, in words; `null` when none does. */
  usedByOf: (...tags: ContactTag[]) => string | null;
  canWrite: boolean;
  actions: TagRowActions;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(tag.tag);
  const colourGroup = useId();
  const usedById = useId();
  const editable = canWrite;
  const color = effectiveTagColor(tag);
  // A colour picked outside the five swatches still shows, ringed, first.
  const swatches = TAG_SWATCHES.includes(color) ? TAG_SWATCHES : [color, ...TAG_SWATCHES];

  // A name another tag has joins the two, so that tag's segments change too.
  const typedName = normalizeTag(draft);
  const joined = renaming
    ? others.filter((other) => normalizeTag(other.tag) === typedName)
    : [];
  const usedBy = renaming ? usedByOf(tag, ...joined) : null;

  const saveRename = () => {
    const name = normalizeTag(draft);
    setRenaming(false);
    if (name && name !== tag.tag) actions.onRename(tag, name, joined);
  };

  return (
    <li
      data-testid={audienceTagTestId(tag.tag)}
      className="border-border flex flex-col gap-2.5 border-b py-3 last:border-b-0"
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2.5">
        {renaming ? (
          <Input
            ref={(node) => node?.focus()}
            value={draft}
            maxLength={TAG_MAX_CHARACTERS}
            aria-label={t(KEYS.renameLabel)}
            aria-describedby={usedBy ? usedById : undefined}
            data-testid={AUDIENCE_TEST_IDS.tagRenameInput}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') saveRename();
              if (event.key === 'Escape') setRenaming(false);
            }}
            className="h-8 max-w-56"
          />
        ) : (
          <TagChip tag={tag.tag} tone={TAG_TONES[color]}>
            <span aria-hidden="true" className="opacity-70">
              {tag.contact_count}
            </span>
          </TagChip>
        )}
        <span className="text-muted-foreground text-caption">
          {t(KEYS.people, { count: tag.contact_count })}
        </span>
        <div
          role="radiogroup"
          aria-label={t(KEYS.colour, { tag: tag.tag })}
          className="flex flex-wrap items-center gap-2 max-md:basis-full md:ms-auto md:gap-1.5"
        >
          {swatches.map((swatch) => (
            <label
              key={swatch}
              data-slot="pill"
              className={cn(
                'relative inline-block size-9 cursor-pointer rounded-full transition-shadow has-disabled:opacity-60 md:size-5.5',
                'has-focus-visible:outline-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-2',
                TONE_CLASSES[TAG_TONES[swatch]].surface,
                swatch === color &&
                  'ring-foreground ring-offset-card ring-2 ring-offset-2',
              )}
            >
              {/* The native radio holds the state; the label around it is the visual swatch.
                  (This comment leads the label on purpose: jsx-a11y 6.10's
                  label-has-associated-control crashes on a label whose first child is an element.) */}
              <input
                type="radio"
                name={colourGroup}
                value={swatch}
                checked={swatch === color}
                aria-label={t(KEYS.colours[swatch])}
                disabled={!editable}
                onChange={() => actions.onRecolour(tag, swatch)}
                className="sr-only"
              />
            </label>
          ))}
        </div>
      </div>
      {renaming && usedBy ? (
        <p
          id={usedById}
          data-testid={AUDIENCE_TEST_IDS.tagRenameUsedBy}
          className="text-warning-foreground text-caption"
        >
          {usedBy}
        </p>
      ) : null}
      {editable ? (
        <div className="grid grid-cols-3 gap-2 md:flex md:justify-end">
          {renaming ? (
            <>
              <span className="max-md:hidden" />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="max-md:h-11"
                onClick={() => setRenaming(false)}
              >
                {t(KEYS.cancel)}
              </Button>
              <Button
                type="button"
                size="sm"
                className="max-md:h-11"
                data-testid={AUDIENCE_TEST_IDS.tagRenameSave}
                onClick={saveRename}
              >
                {t(KEYS.save)}
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="font-semibold max-md:h-11"
                onClick={() => {
                  setDraft(tag.tag);
                  setRenaming(true);
                  actions.onChoosing();
                }}
              >
                {t(KEYS.rename)}
              </Button>
              <DropdownMenu
                onOpenChange={(next) => {
                  if (next) actions.onChoosing();
                }}
              >
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={others.length === 0}
                    // Phones: the prototype's native select look — 17px text, a 16px chevron.
                    className="justify-between font-semibold max-md:h-11 max-md:text-base max-md:font-medium"
                  >
                    <span className="min-w-0 truncate">{t(KEYS.merge)}</span>
                    <ChevronDown aria-hidden className="size-3.5 max-md:size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="max-h-64 overflow-y-auto">
                  {others.map((other) => (
                    <DropdownMenuItem
                      key={other.tag}
                      onSelect={() => actions.onMerge(tag, other)}
                    >
                      {other.tag}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button
                type="button"
                // Prototype `dangerSm`: no fill, the red edge and red ink.
                variant="outline"
                size="sm"
                className="border-destructive-border text-destructive hover:border-destructive hover:bg-destructive-tint bg-transparent font-semibold max-md:h-11"
                onClick={() => actions.onDelete(tag)}
              >
                {t(KEYS.delete)}
              </Button>
            </>
          )}
        </div>
      ) : null}
    </li>
  );
}
