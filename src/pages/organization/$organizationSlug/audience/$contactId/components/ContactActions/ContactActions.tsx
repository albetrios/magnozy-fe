import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { AlertCircle, Inbox, Trash } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import { CONTACT_TEST_IDS } from '../../contact-id.constants.ts';

const KEYS = AUDIENCE_KEYS.contact;

/**
 * The drawer's last row (contact-detail.md › Actions): "Open chat in Inbox"
 * (or "No chat in the Inbox yet", which says so in a toast) and — with
 * `contact:delete` — "Delete contact" behind the confirm.
 */
export function ContactActions({
  handle,
  hasChat,
  canDelete,
  onOpenChat,
  onDelete,
}: {
  handle: string;
  hasChat: boolean;
  canDelete: boolean;
  onOpenChat: () => void;
  onDelete: () => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const [confirming, setConfirming] = useState(false);
  const showNoChatToast = () => notify.info(t(KEYS.actions.noChatToast, { handle }));
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant={hasChat ? 'default' : 'outline'}
        aria-disabled={!hasChat || undefined}
        data-testid={CONTACT_TEST_IDS.openChat}
        className={hasChat ? undefined : 'text-muted-foreground'}
        onClick={hasChat ? onOpenChat : showNoChatToast}
      >
        <Inbox aria-hidden />
        {t(hasChat ? KEYS.actions.openChat : KEYS.actions.noChat)}
      </Button>
      {canDelete ? (
        <Button
          type="button"
          variant="outline"
          data-testid={CONTACT_TEST_IDS.delete}
          className="text-destructive border-destructive/40 ms-auto"
          onClick={() => setConfirming(true)}
        >
          <Trash aria-hidden />
          {t(KEYS.actions.delete)}
        </Button>
      ) : null}
      <ConfirmDialog
        icon={AlertCircle}
        iconTone="blush"
        open={confirming}
        onOpenChange={setConfirming}
        title={t(KEYS.confirm.title, { handle })}
        description={t(AUDIENCE_KEYS.confirm.deleteBody)}
        confirmLabel={t(AUDIENCE_KEYS.confirm.delete)}
        cancelLabel={t(AUDIENCE_KEYS.confirm.keep)}
        destructive
        onConfirm={() => {
          setConfirming(false);
          onDelete();
        }}
      />
    </div>
  );
}
