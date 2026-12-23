import type { ReactNode, RefObject } from 'react';
import { useTranslation } from 'react-i18next';

import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogTitle,
} from '@/shared/components/ResponsiveDialog/index.ts';

import { INBOX_TEST_IDS } from '../../../inbox.constants.ts';

/**
 * The larger view in a sheet with its close button: every picture and video of a phone's chat
 * (Round 3 bug 5), and a shared post on any touch screen (bug 14). Mounted while it is open; focus
 * goes back to what opened it, and the chat does not scroll.
 */
export function PhoneMediaView({
  title,
  opener,
  fallback,
  onOpenChange,
  children,
}: {
  title: string;
  opener: RefObject<HTMLElement | null>;
  /** Takes the focus when `opener` left the page meanwhile (a phone turned on its side draws the tile anew). */
  fallback: RefObject<HTMLElement | null>;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  const { t } = useTranslation(I18N_NAMESPACES.common);
  return (
    <ResponsiveDialog open onOpenChange={onOpenChange}>
      <ResponsiveDialogContent
        closeLabel={t('a11y.close')}
        aria-describedby={undefined}
        data-testid={INBOX_TEST_IDS.mediaPreview}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const target = opener.current?.isConnected ? opener.current : fallback.current;
          target?.focus({ preventScroll: true });
        }}
      >
        <ResponsiveDialogTitle>{title}</ResponsiveDialogTitle>
        <ResponsiveDialogBody>{children}</ResponsiveDialogBody>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
