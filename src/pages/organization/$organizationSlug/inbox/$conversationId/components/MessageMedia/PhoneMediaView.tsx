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
 * The larger view on a phone (Round 3 bug 5): a sheet over the open chat, with its close button.
 * Mounted while it is open; focus goes back to the picture, and the chat does not scroll.
 */
export function PhoneMediaView({
  name,
  thumbElement,
  onOpenChange,
  children,
}: {
  name: string;
  thumbElement: RefObject<HTMLButtonElement | null>;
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
          thumbElement.current?.focus({ preventScroll: true });
        }}
      >
        <ResponsiveDialogTitle>{name}</ResponsiveDialogTitle>
        {/* The whole picture, a tall one too: only as high as the sheet has room for. */}
        <ResponsiveDialogBody className="*:mx-auto *:max-h-none *:max-w-full *:rounded-xl [&_:is(img,video)]:max-h-[68dvh] [&_:is(img,video)]:object-contain">
          {children}
        </ResponsiveDialogBody>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
