import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';

import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { automationHrefs } from '../shared/automation-hrefs.ts';
import { StartPicker } from '../shared/components/StartPicker/index.ts';

/**
 * `ORG/automations/create` (L25): the start picker over the list. Closing goes back to the
 * list; picking a row opens the builder on a fresh, unsaved draft of that start (the first
 * Save creates it, L26). The sheet renders `data-testid="new-automation-sheet"`.
 */
export function CreatePage() {
  const navigate = useNavigate();
  const slug = useOrganizationStore((state) => state.organizationSlug);
  const base = `/organization/${slug ?? ''}`;
  const { current } = useChannelAccounts();
  const [open, setOpen] = useState(true);

  return (
    <StartPicker
      open={open}
      handle={current?.handle ?? null}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) void navigate({ href: automationHrefs.list(base) });
      }}
      onPick={(option) => void navigate({ href: automationHrefs.draft(base, option.id) })}
    />
  );
}
