import { useId, useState } from 'react';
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

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { BUILDER_LIMITS, type LinkButton } from '../../edit.contracts.ts';
import { linkIssue } from '../../edit.validation.ts';

/** Props for the add/edit link button dialog. */
export interface LinkDialogProps {
  /** The link being edited; `null` adds a new one. */
  initial: LinkButton | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (link: LinkButton) => void;
}

/**
 * "Add link button" / "Edit link button": the button's text (≤ 20) and its address, which
 * must be a full `https://` address (D36).
 */
export function LinkDialog({ initial, open, onOpenChange, onSave }: LinkDialogProps) {
  const { t } = useTranslation(BUILDER_NS);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [url, setUrl] = useState(initial?.url ?? '');
  const [shownIssue, setShownIssue] = useState<string | null>(null);
  const errorId = useId();

  const submit = () => {
    const link = { title: title.trim(), url: url.trim() };
    const issue = linkIssue(link);
    if (issue) {
      setShownIssue(t(KEYS.issue(issue)));
      return;
    }
    onSave(link);
    onOpenChange(false);
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-105">
        <ResponsiveDialogTitle>
          {initial ? t(KEYS.link.editTitle) : t(KEYS.link.addTitle)}
        </ResponsiveDialogTitle>
        <ResponsiveDialogBody>
          {/* noValidate: the `type="url"` field would otherwise stop the submit with the
              browser's own bubble, before the D36 https message can show. */}
          <form
            id={errorId + '-form'}
            noValidate
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t(KEYS.link.text)}
              aria-label={t(KEYS.link.text)}
              maxLength={BUILDER_LIMITS.buttonTitle}
              aria-invalid={shownIssue !== null}
              aria-describedby={shownIssue ? errorId : undefined}
              data-testid="builder-link-title"
            />
            <Input
              type="url"
              inputMode="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder={t(KEYS.link.url)}
              aria-label={t(KEYS.link.url)}
              aria-invalid={shownIssue !== null}
              aria-describedby={shownIssue ? errorId : undefined}
              data-testid="builder-link-url"
            />
            {shownIssue ? (
              <p id={errorId} role="alert" className="text-destructive text-[0.8125rem]">
                {shownIssue}
              </p>
            ) : null}
          </form>
        </ResponsiveDialogBody>
        <ResponsiveDialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t(KEYS.link.cancel)}
          </Button>
          <Button type="submit" form={errorId + '-form'} data-testid="builder-link-save">
            {initial ? t(KEYS.link.save) : t(KEYS.link.add)}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
