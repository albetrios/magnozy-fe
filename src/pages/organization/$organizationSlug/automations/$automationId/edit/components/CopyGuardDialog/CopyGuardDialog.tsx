import { useTranslation } from 'react-i18next';

import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
} from '@/shared/components/ResponsiveDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';

/** Props for the "Keep this copy?" dialog shown when an untouched duplicate is closed. */
export interface CopyGuardDialogProps {
  open: boolean;
  name: string;
  onCancel: () => void;
  onKeep: () => void;
  onDiscard: () => void;
}

/**
 * "Keep this copy?" (C-product §2.3 #20): closing a duplicate nobody changed asks whether to
 * keep it as a draft or discard it — three actions, so not the two-button confirm.
 */
export function CopyGuardDialog({
  open,
  name,
  onCancel,
  onKeep,
  onDiscard,
}: CopyGuardDialogProps) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(next) => (next ? undefined : onCancel())}
    >
      <ResponsiveDialogContent>
        <ResponsiveDialogTitle>{t(KEYS.copyGuard.title)}</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>
          {t(KEYS.copyGuard.body, { name })}
        </ResponsiveDialogDescription>
        <ResponsiveDialogFooter>
          <Button
            type="button"
            variant="destructive"
            data-testid={IDS.copyDiscard}
            onClick={onDiscard}
          >
            {t(KEYS.copyGuard.discard)}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            {t(KEYS.copyGuard.cancel)}
          </Button>
          <Button type="button" data-testid={IDS.copyKeep} onClick={onKeep}>
            {t(KEYS.copyGuard.keep)}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
