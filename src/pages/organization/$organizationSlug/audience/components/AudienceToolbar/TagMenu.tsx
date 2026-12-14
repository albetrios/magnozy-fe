import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/components/ui/button.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu.tsx';
import { ChevronDown, Tag, X } from '@/shared/icons/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
} from '../../audience.constants.ts';
import type { ContactTag } from '../../shared/audience-contracts.ts';

/** The tag filter (the URL's `tag`): a menu of every tag with its count, and an × to clear it. */
export function TagMenu({
  tag,
  tags,
  onChange,
}: {
  tag: string;
  tags: readonly ContactTag[];
  onChange: (tag: string) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  return (
    <div className="flex items-center gap-1">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            data-testid={AUDIENCE_TEST_IDS.tagFilter}
            className="min-h-10 gap-2 rounded-xl"
          >
            <Tag aria-hidden className="size-4" />
            <span className="max-w-40 truncate font-semibold">
              {tag || t(AUDIENCE_KEYS.toolbar.allTags)}
            </span>
            <ChevronDown aria-hidden className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="max-h-80 min-w-52 overflow-y-auto">
          <DropdownMenuLabel>{t(AUDIENCE_KEYS.toolbar.tag)}</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={tag} onValueChange={onChange}>
            <DropdownMenuRadioItem value="">
              {t(AUDIENCE_KEYS.toolbar.allTags)}
            </DropdownMenuRadioItem>
            {tags.map((option) => (
              <DropdownMenuRadioItem key={option.tag} value={option.tag}>
                <span className="flex-1 truncate">{option.tag}</span>
                <span className="text-muted-foreground font-mono">
                  {option.contact_count}
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      {tag ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t(AUDIENCE_KEYS.toolbar.clearTag)}
          data-testid={AUDIENCE_TEST_IDS.clearTag}
          onClick={() => onChange('')}
        >
          <X aria-hidden />
        </Button>
      ) : null}
    </div>
  );
}
