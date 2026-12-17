import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AUTH_KEYS, AUTH_NS } from '@/shared/auth/auth-shell.constants.ts';
import { CreateOrganizationDialog } from '@/shared/components/CreateOrganizationDialog/index.ts';
import { EmptyState } from '@/shared/components/EmptyState/index.ts';
import { PublicThemeToggle } from '@/shared/components/PublicFrame/index.ts';
import { RateLimitNotice } from '@/shared/components/RateLimitNotice/RateLimitNotice.tsx';
import { SkeletonBar } from '@/shared/components/SkeletonRows/index.ts';
import { StatusLayout } from '@/shared/components/StatusLayout/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { SectionErrorBoundary } from '@/shared/components/WidgetErrorBoundary/index.ts';
import {
  getRateLimitRetryAfterSeconds,
  isRateLimitError,
} from '@/shared/errors/rate-limit.ts';
import { useSignInWorkspace } from '@/shared/hooks/useSignInWorkspace/index.ts';
import { Plus, Search } from '@/shared/icons/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { useMyInvitations } from '@/shared/tenancy/my-invitations.ts';

import { InvitationList } from './components/InvitationList/index.ts';
import { type DefaultChoice, WorkspaceRow } from './components/WorkspaceRow/index.ts';
import { useWorkspaceCards } from './hooks/useWorkspaceCards/index.ts';
import { filterWorkspaces, WORKSPACE_SEARCH_MAX_LENGTH } from './workspaces-filter.ts';

/** ArrowUp / ArrowDown move between the rows' links (workspaces.md, Keyboard). */
function moveBetweenRows(event: KeyboardEvent<HTMLAnchorElement>) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  const list = event.currentTarget.closest('ul');
  if (!list) return;
  const links = Array.from(list.querySelectorAll<HTMLElement>('[data-workspace-row]'));
  const at = links.indexOf(event.currentTarget);
  if (at === -1) return;
  event.preventDefault();
  const next = event.key === 'ArrowDown' ? at + 1 : at - 1;
  links[(next + links.length) % links.length]?.focus();
}

/** How long a 429 without a retry delay waits before the list loads again. */
const RATE_LIMIT_WAIT_SECONDS = 5;

/**
 * The rows, the search over them and their empty / error states. Split out so
 * the boundary wraps a real unit: a throw in a row takes the list, not the
 * page, and "Create workspace" underneath stays reachable — this screen is
 * where the resolver sends someone with nowhere else to land.
 */
function WorkspaceList({ invited }: Readonly<{ invited: boolean }>) {
  const { t } = useTranslation(AUTH_NS);
  const { data, isLoading, isError, error, refetch } = useWorkspaceCards();
  const activeId = useOrganizationStore((state) => state.organizationId);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const workspaces = data ?? [];
  const rows = filterWorkspaces(workspaces, query);
  // The workspace that opens at sign-in — only with two or more to choose between.
  const { pinnedId, canChoose, choose } = useSignInWorkspace();
  const defaultChoice: DefaultChoice | null = canChoose ? { pinnedId, choose } : null;
  const hasWorkspaces = workspaces.length > 0;

  // Initial focus: the search, once there is something to search.
  useEffect(() => {
    if (hasWorkspaces) searchRef.current?.focus({ preventScroll: true });
  }, [hasWorkspaces]);

  // A 429 loads the list again once the server's wait is over (fix-design-ditto R5).
  const waitSeconds = isRateLimitError(error)
    ? (getRateLimitRetryAfterSeconds(error) ?? RATE_LIMIT_WAIT_SECONDS)
    : 0;
  useEffect(() => {
    if (waitSeconds === 0) return;
    const id = window.setTimeout(() => void refetch(), waitSeconds * 1000);
    return () => window.clearTimeout(id);
  }, [error, waitSeconds, refetch]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2" data-testid="organization-picker-loading">
        <SkeletonBar shape="field" className="h-16" />
        <SkeletonBar shape="field" className="h-16" />
        <SkeletonBar shape="field" className="h-16" />
      </div>
    );
  }

  if (isError && isRateLimitError(error)) {
    return <RateLimitNotice error={error} />;
  }

  if (isError) {
    return (
      <div data-testid="organization-picker-error">
        <EmptyState
          variant="card"
          title={t(AUTH_KEYS.organizationPicker.loadError)}
          action={
            // No spinner on purpose: retrying puts the query back to pending, so
            // the skeletons replace this card (PICK-1) and it cannot be spammed.
            <Button
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
              data-testid="organization-picker-retry"
            >
              {t(AUTH_KEYS.common.tryAgain)}
            </Button>
          }
        />
      </div>
    );
  }

  // Someone who is only invited has their invitations above, not "No workspaces yet".
  if (!hasWorkspaces) {
    return invited ? null : (
      <EmptyState
        variant="inline"
        testId="organization-picker-empty"
        title={t(AUTH_KEYS.organizationPicker.emptyTitle)}
        description={t(AUTH_KEYS.organizationPicker.emptyBody)}
        className="py-4"
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search
          aria-hidden="true"
          className="text-muted-foreground pointer-events-none absolute start-3.5 top-1/2 size-3.75 -translate-y-1/2"
        />
        <Input
          ref={searchRef}
          type="search"
          value={query}
          maxLength={WORKSPACE_SEARCH_MAX_LENGTH}
          onChange={(event) => setQuery(event.target.value)}
          aria-label={t(AUTH_KEYS.organizationPicker.search)}
          placeholder={t(AUTH_KEYS.organizationPicker.search)}
          className="h-11 rounded-md ps-9.5"
          data-testid="organization-picker-search"
        />
      </div>
      {rows.length === 0 ? (
        // Centred, with the search glyph and a title, like every other search no-match.
        <EmptyState
          variant="compact"
          icon={<Search aria-hidden />}
          testId="organization-picker-no-match"
          title={t(AUTH_KEYS.organizationPicker.noMatchTitle)}
          description={t(AUTH_KEYS.organizationPicker.noMatchBody)}
          className="py-6"
        />
      ) : (
        <ul
          className="flex flex-col gap-2"
          aria-label={t(AUTH_KEYS.organizationPicker.listTitle)}
        >
          {rows.map((workspace, index) => (
            <WorkspaceRow
              key={workspace.id}
              workspace={workspace}
              index={index}
              isActive={workspace.id === activeId}
              defaultChoice={defaultChoice}
              onKeyDown={moveBetweenRows}
            />
          ))}
        </ul>
      )}
      {defaultChoice ? (
        <p
          className="text-muted-foreground text-caption px-1.5"
          data-testid="organization-picker-default-hint"
        >
          {t(AUTH_KEYS.organizationPicker.defaultHint)}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Choose a workspace (workspaces.md) — the public status frame holding one
 * card: the title, the pending invitations (Accept or Decline each), the search
 * and the workspace rows, then "Create workspace". Picking a row opens the
 * workspace's Automations with "Opened {name}". Someone invited into no
 * workspace yet reads "You're invited", and Create becomes "Create my own
 * workspace instead".
 */
export function WorkspacesPage() {
  const { t } = useTranslation(AUTH_NS);
  const [createOpen, setCreateOpen] = useState(false);
  const invitations = useMyInvitations().data ?? [];
  const workspaces = useWorkspaceCards().data;
  const invited = invitations.length > 0;
  // Invited and in no workspace yet: this screen is their invitations, with
  // "create my own" as the way out instead of the main path.
  const onlyInvited = invited && workspaces !== undefined && workspaces.length === 0;

  return (
    <StatusLayout testId="organization-page" controls={<PublicThemeToggle />}>
      <div
        data-slot="card"
        className="bg-card border-border animate-rise flex w-full max-w-110 flex-col gap-5 rounded-4xl border px-7 pt-8 pb-7 [--elevation-card:var(--elevation-panel)]"
      >
        <header className="flex flex-col gap-2">
          <h1 className="font-heading text-[26px] leading-[1.06] font-extrabold tracking-[-0.04em] md:text-3xl">
            {t(
              onlyInvited
                ? AUTH_KEYS.organizationPicker.invitedHeading
                : AUTH_KEYS.organizationPicker.heading,
            )}
          </h1>
          <p className="text-muted-foreground text-[0.9375rem] leading-normal">
            {t(
              onlyInvited
                ? AUTH_KEYS.organizationPicker.invitedSubheading
                : AUTH_KEYS.organizationPicker.subheading,
            )}
          </p>
        </header>

        {invited ? (
          <SectionErrorBoundary
            title={t(AUTH_KEYS.organizationPicker.invitationsTitle)}
            testId="organization-picker-invitations-error"
          >
            <InvitationList invitations={invitations} />
          </SectionErrorBoundary>
        ) : null}

        <SectionErrorBoundary
          title={t(AUTH_KEYS.organizationPicker.listTitle)}
          testId="organization-picker-list-error"
        >
          <WorkspaceList invited={invited} />
        </SectionErrorBoundary>

        <Button
          variant="outline"
          className="min-h-11 w-full rounded-md text-sm font-semibold"
          onClick={() => setCreateOpen(true)}
          data-testid="organization-picker-create"
        >
          <Plus className="size-4.25" aria-hidden="true" />
          {t(
            onlyInvited
              ? AUTH_KEYS.organizationPicker.createOwn
              : AUTH_KEYS.organizationPicker.create,
          )}
        </Button>
      </div>

      <CreateOrganizationDialog open={createOpen} onOpenChange={setCreateOpen} />
    </StatusLayout>
  );
}
