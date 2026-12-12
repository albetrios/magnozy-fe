import { useState } from 'react';

import { blankValues } from '../shared/broadcast-editor-model.ts';
import { BroadcastEditor } from '../shared/components/BroadcastEditor/index.ts';
import { useActiveChannelAccount } from '../shared/hooks/useBroadcasts/index.ts';
import { useEditorAccess } from '../shared/hooks/useEditorAccess/index.ts';

/**
 * New broadcast (broadcast-editor.md, create): the editor sheet over the
 * list, on the prototype's blank (`bcBlank`: whole audience, send now, 10:00,
 * 3 days, skip mid-automation). Viewers are turned back with a toast.
 */
export function CreatePage() {
  const { canWrite, close } = useEditorAccess();
  const account = useActiveChannelAccount();
  const [initial] = useState(blankValues);
  if (!canWrite || account.isPending) return null;
  return (
    <BroadcastEditor
      testId="broadcast-create"
      original={null}
      initial={initial}
      accountId={account.accountId}
      handle={account.handle ?? ''}
      onClose={close}
    />
  );
}
