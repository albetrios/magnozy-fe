import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/components/ui/button.tsx';
import { Dialog, DialogContent, DialogTitle } from '@/shared/components/ui/dialog.tsx';
import { Input } from '@/shared/components/ui/input.tsx';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { BUILDER_LIMITS, type LinkButton } from '../../edit.contracts.ts';
import { linkIssue } from '../../edit.validation.ts';
import { Field } from '../Field/index.ts';

/** Props for the add/edit link button dialog. */
export interface LinkDialogProps {
  /** The link being edited; `null` adds a new one. */
  initial: LinkButton | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (link: LinkButton) => void;
}

/**
 * "Add link button" / "Edit link button" (the prototype's dialog): "Button label" (≤ 20) and
 * "URL", which must be a full `https://` address (D36); Cancel · Save link. A centred dialog
 * on every width, phones included, as the prototype draws it (not the phone bottom sheet).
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined} className="sm:max-w-105">
        <DialogTitle>
          {initial ? t(KEYS.link.editTitle) : t(KEYS.link.addTitle)}
        </DialogTitle>
        <div data-slot="dialog-body" className="min-h-0">
          {/* noValidate: the `type="url"` field would otherwise stop the submit with the
              browser's own bubble, before the D36 https message can show. */}
          <form
            id={errorId + '-form'}
            noValidate
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              // React carries a submit through the dialog's portal to the builder's form behind
              // it, which would save the whole automation (Round 4 bug 5).
              event.stopPropagation();
              submit();
            }}
          >
            <Field label={t(KEYS.link.text)}>
              {(id) => (
                <Input
                  id={id}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder={t(KEYS.link.textPlaceholder)}
                  maxLength={BUILDER_LIMITS.buttonTitle}
                  aria-invalid={shownIssue !== null}
                  aria-describedby={shownIssue ? errorId : undefined}
                  data-testid="builder-link-title"
                  className="h-11 rounded-md"
                />
              )}
            </Field>
            <Field label={t(KEYS.link.urlLabel)}>
              {(id) => (
                <Input
                  id={id}
                  type="url"
                  inputMode="url"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder={t(KEYS.link.url)}
                  aria-invalid={shownIssue !== null}
                  aria-describedby={shownIssue ? errorId : undefined}
                  data-testid="builder-link-url"
                  className="h-11 rounded-md"
                />
              )}
            </Field>
            {shownIssue ? (
              <p id={errorId} role="alert" className="text-destructive text-[0.8125rem]">
                {shownIssue}
              </p>
            ) : null}
          </form>
        </div>
        <div
          data-slot="dialog-footer"
          className="flex flex-wrap items-center justify-end gap-2"
        >
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t(KEYS.link.cancel)}
          </Button>
          <Button type="submit" form={errorId + '-form'} data-testid="builder-link-save">
            {t(KEYS.link.save)}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
