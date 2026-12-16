import type { TFunction } from 'i18next';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { Webhook, WebhookTestResult } from '@/shared/api/webhook-contracts.ts';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { EmptyState } from '@/shared/components/EmptyState/index.ts';
import { PanelSkeleton } from '@/shared/components/PanelSkeleton/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import {
  SettingsList,
  SettingsListRow,
  settingsRowActionClass,
  SettingsRowTile,
} from '@/shared/components/SettingsCard/index.ts';
import { ApiKeysSections } from '@/shared/components/SettingsModal/organization/api-keys/ApiKeysSections.tsx';
import {
  SettingsPageBody,
  SettingsPageSection,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { INTEGRATIONS_WEBHOOKS_CHECK } from '@/shared/components/SettingsModal/settings-permissions.ts';
import { SettingsSectionHeader } from '@/shared/components/SettingsModal/SettingsPanelShell.tsx';
import { Button } from '@/shared/components/ui/button.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import {
  useDeleteWebhook,
  useTestWebhook,
  useWebhooks,
} from '@/shared/hooks/useWebhooks/index.ts';
import {
  Eye,
  LinkIcon,
  Plug,
  Plus,
  SlidersHorizontal,
  Trash,
  Zap,
} from '@/shared/icons/index.ts';

import { WebhookDeliveryAttemptsDialog } from './WebhookDeliveryAttemptsDialog.tsx';
import { WebhookFormDialog } from './WebhookFormDialog.tsx';

/**
 * Write access to webhooks — `webhook:manage`, the permission magnozy-be enforces on
 * `POST`/`DELETE /notify/webhooks`. Webhooks are a team surface, so the org-type guard stays.
 */
function useCanManageWebhooks(): boolean {
  return useCan({ permission: 'webhook:manage', teamOrganizationOnly: true });
}

/**
 * Turn a test-delivery outcome into the line shown under the row.
 *
 * @remarks
 * Three outcomes, not two: delivered, refused with a status, and never reached at all
 * (`statusCode === null`, e.g. DNS or TLS failure). Collapsing the last two would tell an
 * operator the endpoint answered when nothing did.
 */
function describeTestResult(
  result: WebhookTestResult,
  translate: TFunction<typeof SETTINGS_NS>,
): string {
  const integrations = SETTINGS_KEYS.panels.integrations;
  if (result.success) {
    return translate(integrations.testSucceeded, { status: result.statusCode });
  }
  if (result.statusCode === null) {
    return translate(integrations.testNoStatus);
  }
  return translate(integrations.testFailed, { status: result.statusCode });
}

/** Webhooks — list, create/edit, test delivery, delivery history and delete. */
function WebhooksSection() {
  const { t: tSettings } = useTranslation(SETTINGS_NS);
  const integrations = SETTINGS_KEYS.panels.integrations;
  const { data: hooks, isLoading, isError, isFetching, refetch } = useWebhooks();
  const canManage = useCanManageWebhooks();
  const remove = useDeleteWebhook();
  const test = useTestWebhook();
  const [toDelete, setToDelete] = useState<Webhook | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Webhook | null>(null);
  // Bumped on every open so WebhookFormDialog remounts and re-seeds from the row being
  // edited. Without it, reopening after a cancelled edit would show the abandoned values.
  const [formGeneration, setFormGeneration] = useState(0);
  const [historyFor, setHistoryFor] = useState<Webhook | null>(null);
  const [testResult, setTestResult] = useState<{ id: string; text: string } | null>(null);

  function openForm(hook: Webhook | null) {
    setEditing(hook);
    setFormGeneration((generation) => generation + 1);
    setFormOpen(true);
  }

  // A refused delivery is NOT a failed request — magnozy-be resolves with `success: false` and
  // the status it got back. Reporting "sent" for a 500 would hide the very breakage this
  // button exists to reveal.
  function runTest(hook: Webhook) {
    setTestResult(null);
    test.mutate(hook.id, {
      onSuccess: (result) => {
        setTestResult({ id: hook.id, text: describeTestResult(result, tSettings) });
      },
    });
  }

  return (
    <SettingsPageSection
      title={tSettings(integrations.webhooksTitle)}
      action={
        canManage ? (
          <Button
            variant="outline"
            className="min-h-10 rounded-md"
            onClick={() => openForm(null)}
            data-testid="webhook-add"
          >
            <Plus className="size-4" />
            {tSettings(integrations.addWebhook)}
          </Button>
        ) : undefined
      }
    >
      {isLoading ? <PanelSkeleton testId="webhooks-loading" /> : null}

      {isError ? (
        <div data-testid="webhooks-error">
          <RetryError
            message={tSettings(integrations.webhooksLoadFailed)}
            onRetry={() => {
              void refetch();
            }}
            isRetrying={isFetching}
          />
        </div>
      ) : null}

      {!isError && hooks && hooks.length === 0 ? (
        <EmptyState
          tone="plum"
          className="pt-6 pb-7"
          icon={<Plug />}
          title={tSettings(integrations.webhooksEmptyTitle)}
          description={tSettings(integrations.webhooksEmptyDescription)}
        />
      ) : null}

      {!isError && hooks && hooks.length > 0 ? (
        <SettingsList data-testid="webhooks-list">
          {hooks.map((hook) => (
            <SettingsListRow key={hook.id} className="gap-2">
              <SettingsRowTile icon={LinkIcon} />
              <div className="ms-1 min-w-0 flex-1">
                <p
                  dir="ltr"
                  className="text-body truncate [text-align:match-parent] font-mono"
                >
                  {hook.url}
                </p>
                <p className="text-muted-foreground text-caption truncate">
                  {hook.events.join(', ')}
                </p>
                {testResult?.id === hook.id ? (
                  // `<output>` rather than `role="status"`: it carries the same
                  // implicit live region, and some assistive tech announces the
                  // native element where it ignores the ARIA role (S6819).
                  <output
                    className="text-muted-foreground-strong mt-1 block text-xs"
                    data-testid={`webhook-test-result-${hook.id}`}
                  >
                    {testResult.text}
                  </output>
                ) : null}
              </div>
              {/*
                  History is `webhook:read`, which every caller who can see this list already
                  holds. Edit, test and delete are `webhook:manage` — a reader gets the
                  diagnosis without the controls that change anything.
                */}
              <Button
                variant="outline"
                size="icon-sm"
                className={settingsRowActionClass()}
                aria-label={tSettings(integrations.deliveryAttemptsAria, {
                  url: hook.url,
                })}
                onClick={() => setHistoryFor(hook)}
                data-testid={`webhook-history-${hook.id}`}
              >
                <Eye className="size-3.5" />
              </Button>
              {canManage ? (
                <>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    className={settingsRowActionClass()}
                    aria-label={tSettings(integrations.testWebhookAria, {
                      url: hook.url,
                    })}
                    onClick={() => runTest(hook)}
                    isLoading={test.isPending && test.variables === hook.id}
                    data-testid={`webhook-test-${hook.id}`}
                  >
                    <Zap className="size-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    className={settingsRowActionClass()}
                    aria-label={tSettings(integrations.editWebhookAria, {
                      url: hook.url,
                    })}
                    onClick={() => openForm(hook)}
                    data-testid={`webhook-edit-${hook.id}`}
                  >
                    <SlidersHorizontal className="size-3.5" />
                  </Button>
                  {/* The destructive action last, after the table's 1px divider. */}
                  <span aria-hidden="true" className="bg-border h-4.5 w-px flex-none" />
                  <Button
                    variant="outline"
                    size="icon-sm"
                    className={settingsRowActionClass(true)}
                    aria-label={tSettings(integrations.deleteWebhookAria, {
                      url: hook.url,
                    })}
                    onClick={() => setToDelete(hook)}
                    data-testid={`webhook-delete-${hook.id}`}
                  >
                    <Trash className="size-3.5" />
                  </Button>
                </>
              ) : null}
            </SettingsListRow>
          ))}
        </SettingsList>
      ) : null}

      <WebhookFormDialog
        key={formGeneration}
        open={formOpen}
        onOpenChange={setFormOpen}
        webhook={editing}
      />

      <WebhookDeliveryAttemptsDialog
        webhookId={historyFor?.id ?? null}
        webhookUrl={historyFor?.url ?? ''}
        onClose={() => setHistoryFor(null)}
      />

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => {
          if (!open) setToDelete(null);
        }}
        title={tSettings(integrations.deleteWebhookTitle)}
        description={tSettings(integrations.deleteWebhookDescription)}
        confirmLabel={tSettings(integrations.deleteConfirm)}
        destructive
        onConfirm={async () => {
          if (toDelete) await remove.mutateAsync(toDelete.id);
        }}
      />
    </SettingsPageSection>
  );
}

/**
 * Integrations panel — API keys (create/revoke) + outbound webhooks (create/delete).
 *
 * Each resource is gated on the permission magnozy-be enforces for it: `api-key:manage` and
 * `webhook:manage` respectively. One shared `role:manage` flag used to gate both, which failed
 * in each direction — it showed controls to a caller the API answers with 403, and hid them
 * from a caller who held the right code but not `role:manage`. Both combinations are reachable,
 * since the role builder grants those codes independently.
 */
export function OrganizationIntegrationsPanel() {
  // Webhooks are only shown when the caller can actually read them; API keys are
  // the always-available part of this section (see settings-permissions.ts).
  // `useAccessResolved` distinguishes "not allowed" from "not resolved yet" — without it a
  // corrected gate renders hidden on first paint and pops in a beat later (SET-23).
  const canReadWebhooks = useCan(INTEGRATIONS_WEBHOOKS_CHECK);
  return (
    <section data-testid="settings-organization-integrations">
      {/* Its sub line describes what is on screen — "API keys." where the webhooks half
          stays hidden (a personal workspace reaches this Account section too), by the
          same check as above. */}
      <SettingsSectionHeader section="api-keys" />
      <SettingsPageBody>
        <ApiKeysSections />
        {canReadWebhooks ? <WebhooksSection /> : null}
      </SettingsPageBody>
    </section>
  );
}
