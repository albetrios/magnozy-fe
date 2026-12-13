import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { Tone } from '@/shared/api/app/app-schema.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { X } from '@/shared/icons/index.ts';

import { toneOfTag } from '../../../../shared/tag-tones.ts';
import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import { TAG_MAX_CHARACTERS } from '../../../shared/audience-contracts.ts';
import { normalizeTag } from '../../../shared/audience-tags.ts';
import { TagChip } from '../../../shared/components/TagChip/index.ts';
import { CONTACT_TEST_IDS, contactTagRemoveTestId } from '../../contact-id.constants.ts';
import { ContactSection } from '../ContactSection/index.ts';

const KEYS = AUDIENCE_KEYS.contact.tags;

/**
 * The contact's tags (contact-detail.md › Tags): chips with a remove × and an
 * "Add a tag" field for writers — Enter or Add; trimmed, lower-cased, a
 * duplicate ignored.
 */
export function ContactTags({
  tags,
  tagTones,
  canWrite,
  busy,
  onAdd,
  onRemove,
}: {
  tags: readonly string[];
  tagTones: ReadonlyMap<string, Tone>;
  canWrite: boolean;
  busy: boolean;
  onAdd: (tag: string) => void;
  onRemove: (tag: string) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [draft, setDraft] = useState('');
  const add = () => {
    const tag = normalizeTag(draft);
    setDraft('');
    if (tag && !tags.includes(tag)) onAdd(tag);
  };
  return (
    <ContactSection title={t(KEYS.title)}>
      <div className="flex flex-wrap gap-1.5">
        {tags.length === 0 ? (
          <p className="text-muted-foreground text-body">{t(KEYS.none)}</p>
        ) : null}
        {tags.map((tag) => (
          <TagChip
            key={tag}
            tag={tag}
            tone={toneOfTag(tagTones, tag)}
            // Phones: the prototype's 32px chip with 12px text (`[data-fw-cdbody] [data-fw-tagchip]`).
            className="pe-1 max-md:h-8 max-md:text-xs"
          >
            {canWrite ? (
              <button
                type="button"
                aria-label={t(KEYS.remove, { tag })}
                data-testid={contactTagRemoveTestId(tag)}
                data-slot="pill"
                onClick={() => onRemove(tag)}
                className="hover:bg-background/40 flex size-5 items-center justify-center rounded-full"
              >
                <X aria-hidden className="size-3" />
              </button>
            ) : null}
          </TagChip>
        ))}
      </div>
      {canWrite ? (
        <div className="flex items-center gap-2 pt-3">
          <Input
            value={draft}
            maxLength={TAG_MAX_CHARACTERS}
            placeholder={t(KEYS.addLabel)}
            aria-label={t(KEYS.addLabel)}
            data-testid={CONTACT_TEST_IDS.tagInput}
            // Phones: the prototype's 44px input and Add button (`[data-fw-cdbody] input`).
            className="max-md:h-11"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') add();
            }}
          />
          <Button
            type="button"
            variant="outline"
            isLoading={busy}
            data-testid={CONTACT_TEST_IDS.tagAdd}
            className="max-md:h-11"
            onClick={add}
          >
            {t(KEYS.add)}
          </Button>
        </div>
      ) : null}
    </ContactSection>
  );
}
