import { useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { connectHref } from '@/shared/channel-connect/connect-return.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { useNow } from '@/shared/hooks/useNow/index.ts';
import { TriangleAlert } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from '../../../broadcasts.constants.ts';
import type { SendingStop } from '../../broadcasts-contracts.ts';
import { needsReconnect, sendingStopLine, stopEndText } from './sending-stop-copy.ts';

const KEYS = BROADCASTS_KEYS.hold;

/**
 * Instagram stopped the account's broadcasts (bug 26, D15): why, and when they go on. A stop only
 * a reconnect ends offers Reconnect to those who manage accounts (`channel-account:manage`) and
 * tells other writers to ask an Admin; a viewer reads the reason alone. The list and the report
 * share it, and leave it out while the account is paused: that has its own note.
 */
export function SendingStopNote({
  stop,
  handle,
  organizationSlug,
  returnHref,
  className,
}: {
  stop: SendingStop;
  handle: string | null;
  organizationSlug: string;
  /** The page the connect sheet closes back to. */
  returnHref: string;
  className?: string;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatDate } = useLocaleFormat();
  const now = useNow();
  const router = useRouter();
  const canManage = useCan({ permission: 'channel-account:manage' });
  const canWrite = useCan({ permission: 'automation:update' });
  const reconnects = needsReconnect(stop);
  const line = sendingStopLine(t, stop, handle, (iso) =>
    stopEndText(iso, now, formatDate),
  );

  return (
    <div
      role="status"
      data-testid={BROADCASTS_TEST_IDS.hold}
      className={cn(
        'text-caption flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl px-3 py-2',
        TONE_CLASSES.blush.surface,
        className,
      )}
    >
      {/* Under 15rem beside the button (a phone), the button takes a line of its own. */}
      <p className="flex min-w-0 flex-1 basis-60 items-center gap-2">
        <TriangleAlert aria-hidden className="size-4 flex-none" />
        <span className="min-w-0 wrap-anywhere">
          {line}
          {reconnects && canWrite && !canManage ? ` ${t(KEYS.askAdmin)}` : null}
        </span>
      </p>
      {reconnects && canManage ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-testid={BROADCASTS_TEST_IDS.holdReconnect}
          className="text-foreground"
          onClick={() =>
            void router.navigate({
              href: connectHref(organizationSlug, 'intro', returnHref, 'reconnect'),
            })
          }
        >
          {t(KEYS.action)}
        </Button>
      ) : null}
    </div>
  );
}
