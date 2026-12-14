import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
} from '@/shared/components/ResponsiveDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { notify } from '@/shared/notify/index.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../audience.constants.ts';

/** The longest segment name the field takes. */
const NAME_MAX_CHARACTERS = 60;

/** Name a new segment, or rename one (audience.md › Segment dropdown). */
export function SegmentNameDialog({
  mode,
  initialName,
  busy,
  onOpenChange,
  onSubmit,
}: {
  /** `null` keeps the dialog shut. */
  mode: 'save' | 'rename' | null;
  initialName: string;
  busy: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (name: string) => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [draft, setDraft] = useState(initialName);
  const [seen, setSeen] = useState({ mode, initialName });
  if (seen.mode !== mode || seen.initialName !== initialName) {
    setSeen({ mode, initialName });
    setDraft(initialName);
  }
  const submit = () => {
    const name = draft.trim();
    if (!name) {
      notify.info(t(AUDIENCE_KEYS.segments.nameEmpty));
      return;
    }
    onSubmit(name);
  };
  const title =
    mode === 'rename' ? AUDIENCE_KEYS.segments.rename : AUDIENCE_KEYS.segments.save;
  return (
    <ResponsiveDialog open={mode !== null} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent
        closeLabel={t(AUDIENCE_KEYS.segments.cancel)}
        className="sm:max-w-md"
      >
        <ResponsiveDialogTitle>{t(title)}</ResponsiveDialogTitle>
        <ResponsiveDialogBody className="flex flex-col gap-2">
          <Input
            value={draft}
            maxLength={NAME_MAX_CHARACTERS}

            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') submit();
            }}
            aria-label={t(AUDIENCE_KEYS.segments.nameLabel)}
            placeholder={t(AUDIENCE_KEYS.segments.nameLabel)}
          />
          <p className="text-muted-foreground text-caption">
            {t(AUDIENCE_KEYS.segments.nameHint)}
          </p>
        </ResponsiveDialogBody>
        <ResponsiveDialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            {t(AUDIENCE_KEYS.segments.cancel)}
          </Button>
          <Button type="button" isLoading={busy} onClick={submit}>
            {t(
              mode === 'rename'
                ? AUDIENCE_KEYS.segments.renameButton
                : AUDIENCE_KEYS.segments.saveButton,
            )}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
