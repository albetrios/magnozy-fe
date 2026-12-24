import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Textarea } from '@/shared/components/ui/textarea.tsx';
import { notify } from '@/shared/notify/index.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import { NOTE_MAX_CHARACTERS } from '../../../shared/audience-contracts.ts';
import type {
  NoteSave,
  NoteSaveOutcome,
} from '../../../shared/hooks/useAudience/index.ts';
import { CONTACT_TEST_IDS, NOTE_SAVE_DELAY_MS } from '../../contact-id.constants.ts';
import { ContactSection } from '../ContactSection/index.ts';

const KEYS = AUDIENCE_KEYS.contact.note;

/**
 * The private note (contact-detail.md › Private note): it saves itself once
 * typing rests (600ms) and when the field loses focus — at most 2,000
 * characters (magnozy-be's limit); an empty note clears it. Read-only for
 * viewers.
 *
 * Each save names the note the text was built on (`base`), and any text it sent without an answer. When someone else changed the
 * note meanwhile, the save is refused (Round 5 bug 8): the text stays in the box, saving
 * stops, and a line says so — or, with the drawer already closed, a message that keeps the
 * text for a copy. An untouched box follows a newer note.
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
  /** Saves `note` in place of one of `bases`; `changed` when the stored note is another one. */
  onSave: (save: NoteSave) => Promise<NoteSaveOutcome>;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [draft, setDraft] = useState(note ?? '');
  const [conflict, setConflict] = useState(false);
  /** The stored note the text in the box was built on. */
  const base = useRef((note ?? '').trim());
  /**
   * Texts sent whose answer never came. Any may be stored, so found there it is this box's own
   * save, and until a save is answered the box is never taken as saved or as untouched.
   */
  const unanswered = useRef<string[]>([]);
  const typed = useRef(note ?? '');
  const refused = useRef(false);
  const mounted = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** One save after another, so each builds on the one before it. */
  const saves = useRef<Promise<void>>(Promise.resolve());

  const keepForCopy = (text: string) =>
    notify.error(t(KEYS.changedClosed), {
      duration: Infinity,
      action: {
        label: t(KEYS.copy),
        onClick: () => {
          navigator.clipboard.writeText(text).catch(() => undefined);
        },
      },
    });

  const save = async (text: string) => {
    const next = text.trim();
    const isUnsure = unanswered.current.length > 0;
    if (refused.current || (next === base.current && !isUnsure)) return;
    const own = [base.current, ...unanswered.current];
    unanswered.current = [...unanswered.current, next];
    const outcome = await onSave({ note: next || null, bases: own, isUnsure });
    if (outcome === 'saved') {
      unanswered.current = [];
      base.current = next;
      return;
    }
    refused.current = true;
    if (mounted.current) setConflict(true);
    else keepForCopy(typed.current);
  };

  const flush = (text: string) => {
    clearTimeout(timer.current);
    // A failed save raises its own message; the next one tries the text again.
    saves.current = saves.current.then(() => save(text)).catch(() => undefined);
  };

  // Closing the drawer mid-pause still saves what was typed.
  const leave = useEffectEvent(() => {
    if (refused.current) keepForCopy(typed.current);
    else flush(typed.current);
  });
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      leave();
    };
  }, []);

  // A newer note read meanwhile shows in a box nobody typed in; the box's own save coming
  // back is no newer note — it would take the space just typed at the end.
  const follow = useEffectEvent((stored: string) => {
    if (refused.current || unanswered.current.length > 0) return;
    if (typed.current.trim() !== base.current) return;
    if (stored.trim() === base.current) return;
    base.current = stored.trim();
    typed.current = stored;
    setDraft(stored);
  });
  useEffect(() => follow(note ?? ''), [note]);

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
          typed.current = text;
          clearTimeout(timer.current);
          timer.current = setTimeout(() => flush(text), NOTE_SAVE_DELAY_MS);
        }}
        onBlur={() => flush(draft)}
      />
      {conflict ? (
        <p
          role="alert"
          data-testid={CONTACT_TEST_IDS.noteChanged}
          className="text-warning-foreground text-caption mt-1.5"
        >
          {t(KEYS.changed)}
        </p>
      ) : null}
    </ContactSection>
  );
}
