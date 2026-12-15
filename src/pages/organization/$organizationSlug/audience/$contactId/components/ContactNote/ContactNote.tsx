import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Textarea } from '@/shared/components/ui/textarea.tsx';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import { NOTE_MAX_CHARACTERS } from '../../../shared/audience-contracts.ts';
import { CONTACT_TEST_IDS, NOTE_SAVE_DELAY_MS } from '../../contact-id.constants.ts';
import { ContactSection } from '../ContactSection/index.ts';

const KEYS = AUDIENCE_KEYS.contact.note;

/**
 * The private note (contact-detail.md › Private note): it saves itself once
 * typing rests (600ms) and when the field loses focus — at most 2,000
 * characters (magnozy-be's limit); an empty note clears it. Read-only for
 * viewers.
 */
export function ContactNote({
  note,
  canWrite,
  saving,
  onSave,
}: {
  note: string | null;
  canWrite: boolean;
  saving: boolean;
  onSave: (note: string | null) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [draft, setDraft] = useState(note ?? '');
  const saved = useRef(note ?? '');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const unsaved = useRef<string | null>(null);

  const flush = (text: string) => {
    clearTimeout(timer.current);
    unsaved.current = null;
    const next = text.trim();
    if (next === saved.current.trim()) return;
    saved.current = next;
    onSave(next === '' ? null : next);
  };
  // Closing the drawer mid-pause still saves what was typed.
  const leave = useEffectEvent((text: string) => flush(text));
  useEffect(
    () => () => {
      if (unsaved.current !== null) leave(unsaved.current);
    },
    [],
  );

  return (
    <ContactSection
      title={t(KEYS.title)}
      action={
        saving ? (
          <span className="text-muted-foreground text-caption">{t(KEYS.saving)}</span>
        ) : null
      }
    >
      <Textarea
        rows={3}
        value={draft}
        readOnly={!canWrite}
        maxLength={NOTE_MAX_CHARACTERS}
        placeholder={t(KEYS.placeholder)}
        aria-label={t(KEYS.title)}
        data-testid={CONTACT_TEST_IDS.note}
        onChange={(event) => {
          const text = event.target.value;
          setDraft(text);
          unsaved.current = text;
          clearTimeout(timer.current);
          timer.current = setTimeout(() => flush(text), NOTE_SAVE_DELAY_MS);
        }}
        onBlur={() => flush(draft)}
      />
    </ContactSection>
  );
}
