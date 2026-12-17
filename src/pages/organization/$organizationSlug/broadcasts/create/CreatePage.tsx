import { useState } from 'react';

import { atHandle } from '@/shared/api/channel-accounts-contracts.ts';
import { PlaceholderPrecededContext } from '@/shared/components/LazyOverlay/lazy-surface-context.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { CONTENT_FADE_IN_CLASS } from '@/shared/hooks/useShowAfter/index.ts';

import { blankValues } from '../shared/broadcast-editor-model.ts';
import {
  BroadcastEditor,
  EditorLoadingSheet,
} from '../shared/components/BroadcastEditor/index.ts';
import { useEditorAccess } from '../shared/hooks/useEditorAccess/index.ts';

/**
 * New broadcast (broadcast-editor.md, create): the editor sheet over the
 * list, on the prototype's blank (`bcBlank`: whole audience, send now, 10:00,
 * 3 days, skip mid-automation). Viewers are turned back with a toast.
 */
export function CreatePage() {
  const { canWrite, close } = useEditorAccess();
  const account = useChannelAccounts();
  const [initial] = useState(blankValues);
  // The accounts were still loading on arrival: the loading sheet opens first, then the editor.
  const [loadingShown] = useState(() => account.isLoading);
  if (!canWrite) return null;
  if (account.isLoading)
    return <EditorLoadingSheet testId="broadcast-create" onClose={close} />;
  return (
    <PlaceholderPrecededContext value={loadingShown}>
      <BroadcastEditor
        testId="broadcast-create"
        original={null}
        initial={initial}
        accountId={account.current?.id ?? null}
        handle={atHandle(account.current) ?? ''}
        onClose={close}
        bodyClassName={loadingShown ? CONTENT_FADE_IN_CLASS : undefined}
      />
    </PlaceholderPrecededContext>
  );
}
