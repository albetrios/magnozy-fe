import { useState } from 'react';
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

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
  audienceTagTestId,
} from '../../audience.constants.ts';
import {
  type ContactTag,
  TAG_COLORS,
  TAG_MAX_CHARACTERS,
  type TagColor,
} from '../../shared/audience-contracts.ts';
import { normalizeTag, TAG_TONES } from '../../shared/audience-tags.ts';
import { TagChip } from '../../shared/components/TagChip/index.ts';

const KEYS = AUDIENCE_KEYS.tags;

/** What a row can ask for. */
export interface TagRowActions {
  onRecolour: (tag: ContactTag, color: TagColor) => void;
  onRename: (tag: ContactTag, name: string) => void;
  onMerge: (from: ContactTag, into: ContactTag) => void;
  onDelete: (tag: ContactTag) => void;
}

/**
 * One tag of Manage tags (audience.md › Manage tags row): the chip with its
 * count, the colour swatches, Rename, Merge into… and Delete. A viewer sees
 * the row only; a tag without a catalog id (the create fixture's) cannot
 * change yet.
 */
export function TagRow({
  tag,
  others,
  canWrite,
  actions,
}: {
  tag: ContactTag;
  /** The tags it can merge into. */
  others: readonly ContactTag[];
  canWrite: boolean;
  actions: TagRowActions;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(tag.tag);
  const editable = canWrite && tag.id !== undefined;
  const color = tag.color ?? 'gray';

  const saveRename = () => {
    const name = normalizeTag(draft);
    setRenaming(false);
    if (name && name !== tag.tag) actions.onRename(tag, name);
  };

  return (
    <li
      data-testid={audienceTagTestId(tag.tag)}
      className="border-border flex flex-col gap-2 border-b py-3 last:border-b-0"
    >
      <div className="flex flex-wrap items-center gap-2">
        {renaming ? (
          <Input
            ref={(node) => node?.focus()}
            value={draft}
            maxLength={TAG_MAX_CHARACTERS}
            aria-label={t(KEYS.renameLabel)}
            data-testid={AUDIENCE_TEST_IDS.tagRenameInput}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') saveRename();
              if (event.key === 'Escape') setRenaming(false);
            }}
            className="h-8 max-w-56"
          />
        ) : (
          <TagChip tag={tag.tag} tone={TAG_TONES[color]} />
        )}
        <span className="text-muted-foreground text-caption">
          {t(KEYS.people, { count: tag.contact_count })}
        </span>
        <div className="ms-auto flex flex-wrap items-center gap-1">
          {renaming ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setRenaming(false)}
              >
                {t(KEYS.cancel)}
              </Button>
              <Button
                type="button"
                size="xs"
                data-testid={AUDIENCE_TEST_IDS.tagRenameSave}
                onClick={saveRename}
              >
                {t(KEYS.save)}
              </Button>
            </>
          ) : null}
          {editable && !renaming ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => {
                  setDraft(tag.tag);
                  setRenaming(true);
                }}
              >
                {t(KEYS.rename)}
              </Button>
              {others.length > 0 ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button type="button" variant="ghost" size="xs">
                      {t(KEYS.merge)}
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
              ) : null}
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="text-destructive"
                onClick={() => actions.onDelete(tag)}
              >
                {t(KEYS.delete)}
              </Button>
            </>
          ) : null}
        </div>
      </div>
      {tag.id === undefined ? (
        <p className="text-muted-foreground text-caption">{t(KEYS.notYet)}</p>
      ) : (
        <div
          role="radiogroup"
          aria-label={t(KEYS.colour, { tag: tag.tag })}
          className="flex flex-wrap gap-1.5"
        >
          {TAG_COLORS.map((swatch) => (
            <button
              key={swatch}
              type="button"
              role="radio"
              aria-checked={swatch === color}
              aria-label={t(KEYS.colours[swatch])}
              disabled={!editable}
              data-slot="pill"
              onClick={() => actions.onRecolour(tag, swatch)}
              className={cn(
                'size-5.5 rounded-full border-2 disabled:opacity-60',
                TONE_CLASSES[TAG_TONES[swatch]].surface,
                swatch === color ? 'border-foreground' : 'border-transparent',
              )}
            />
          ))}
        </div>
      )}
    </li>
  );
}
