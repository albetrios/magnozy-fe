import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { copySensitiveText } from '@/lib/sensitive-clipboard.ts';
import { cn } from '@/lib/utils.ts';
import type { ApiKey, ApiKeyWithSecret } from '@/shared/api/organization-contracts.ts';
import { LoadMoreRow } from '@/shared/components/LoadMoreRow/index.ts';
import { PanelSkeleton } from '@/shared/components/PanelSkeleton/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import {
  EXPIRY_CHOICES,
  type ExpiryChoice,
  expiryDays,
  isApiKeyExpired,
  oldestFirst,
} from '@/shared/components/SettingsModal/organization/api-keys/api-key-expiry.ts';
import {
  SettingsConfirm,
  SettingsEmpty,
  SettingsField,
  SettingsNote,
  SettingsPageSection,
  SettingsRow,
  SettingsRows,
  SettingsSaveBar,
  SettingsTile,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { useStepUpGuard } from '@/shared/components/StepUpDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { notifyError } from '@/shared/errors/errorHandler.ts';
import { apiErrorReasonOf } from '@/shared/errors/HttpError.ts';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import {
  useApiKeys,
  useCreateApiKey,
  useRevokeApiKey,
  useRotateApiKey,
  useTurnOnApiKey,
} from '@/shared/hooks/useApiKeys/index.ts';
import { useAssignablePermissions } from '@/shared/hooks/useAssignablePermissions/index.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { useNow } from '@/shared/hooks/useNow/index.ts';
import { Check, Key } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

const K = SETTINGS_KEYS.panels.integrations.page;
const ACTION_CLASS = 'min-h-10 rounded-md';
const DANGER_ACTION_CLASS =
  'border-destructive-border text-destructive hover:bg-destructive-tint min-h-10 rounded-md';
const NAME_MAX = 60;

const reportError = (error: unknown) => notify.error(mapFrontendError(error));

/**
 * magnozy-be's refusal to rotate an API key whose `expires_at` has passed (409, contract C3,
 * Round 2 #22): an expired key is replaced by a new one, never rotated back to life; it stays
 * listed and revocable.
 */
const API_KEY_EXPIRED_REASON = 'api_key_expired';

/**
 * magnozy-be's refusal to change an API key whose creator holds a permission the caller does not
 * (403, contract C2, Round 2 #29).
 */
const API_KEY_CREATOR_OUTRANKS_CALLER_REASON = 'api_key_creator_outranks_caller';

/** magnozy-be's refusal to rotate an API key that is turned off (409, Round 3 bug 34). */
const API_KEY_REVOKED_REASON = 'api_key_revoked';

/**
 * The refusals that mean the row was read before it changed — the key expired (C3) or was turned
 * off (Round 3 bug 34), or its creator outranks the caller (C2) — with the line each says; the list is then read again so the row says
 * so too. The panel says them itself: they are this panel's words, kept off the first paint.
 */
const STALE_ROW_LINES: ReadonlyMap<string | undefined, string> = new Map([
  [API_KEY_EXPIRED_REASON, K.expiredRefused],
  [API_KEY_REVOKED_REASON, K.turnedOffRefused],
  [API_KEY_CREATOR_OUTRANKS_CALLER_REASON, K.creatorOutranks],
]);

interface ShownSecret {
  key: ApiKeyWithSecret;
  rotated: boolean;
}

/**
 * Settings › API keys (L48; H:7776–7790): "Create an API key" (name, expiry chips,
 * Create key → re-auth → the secret) and the "API keys" list, oldest first, each with
 * Rotate (confirm → re-auth → the new secret) and Revoke (confirm). A turned-off key says so and
 * offers Turn on in place of Rotate (Round 3 bug 34). The secret dialog
 * shows the key once and cannot be dismissed by overlay or Esc (D64) — "Copy and close".
 * A key carries every permission its creator may delegate (magnozy-be wants ≥1 scope).
 */
export function ApiKeysSections() {
  const canManage = useCan({ permission: 'api-key:manage' });
  const [shown, setShown] = useState<ShownSecret | null>(null);
  return (
    <>
      {canManage ? (
        <CreateKeySection onCreated={(key) => setShown({ key, rotated: false })} />
      ) : null}
      <KeysListSection
        canManage={canManage}
        onRotated={(key) => setShown({ key, rotated: true })}
      />
      <SecretDialog shown={shown} onClose={() => setShown(null)} />
    </>
  );
}

function CreateKeySection({ onCreated }: { onCreated: (key: ApiKeyWithSecret) => void }) {
  const { t } = useTranslation(SETTINGS_NS);
  const create = useCreateApiKey();
  const assignable = useAssignablePermissions();
  const { guard, isGuarding, stepUpDialog } = useStepUpGuard();
  const [name, setName] = useState('');
  const [expiry, setExpiry] = useState<ExpiryChoice>('never');
  const trimmed = name.trim();
  const scopes = assignable.rows.map((entry) => entry.code);
  const ready = trimmed.length > 0 && scopes.length > 0;

  const submit = () => {
    if (!ready) return;
    void guard(
      async () => {
        const key = await create.mutateAsync({
          name: trimmed,
          scopes,
          expiresInDays: expiryDays(expiry),
        });
        setName('');
        setExpiry('never');
        onCreated(key);
      },
      {
        onError: reportError,
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.createKey),
      },
    );
  };

  return (
    <SettingsPageSection title={t(K.createTitle)} data-testid="apikeys-create">
      <form
        className="mt-3.5 flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <SettingsField label={t(K.nameLabel)} htmlFor="apikey-name" hint={t(K.nameHint)}>
          <Input
            id="apikey-name"
            value={name}
            maxLength={NAME_MAX}
            placeholder={t(K.namePlaceholder)}
            onChange={(event) => setName(event.target.value)}
            autoComplete="off"
            data-testid="apikey-name"
          />
        </SettingsField>
        <fieldset aria-label={t(K.expiresLabel)} className="m-0 min-w-auto border-0 p-0">
          <p className="text-muted-foreground mb-2 text-[0.8125rem] font-semibold">
            {t(K.expiresLabel)}
          </p>
          <div className="flex flex-wrap gap-2 max-md:grid max-md:grid-cols-4">
            {EXPIRY_CHOICES.map((choice) => {
              const on = choice.id === expiry;
              return (
                <button
                  key={choice.id}
                  type="button"
                  aria-pressed={on}
                  aria-label={t(K.expiresAria, { label: t(choice.label) })}
                  onClick={() => setExpiry(choice.id)}
                  data-slot="pill"
                  data-testid={`apikey-expiry-${choice.id}`}
                  className={cn(
                    'inline-flex min-h-8 items-center justify-center rounded-full border-[1.5px] px-3 text-[0.8125rem] font-semibold max-md:min-h-11 max-md:px-1',
                    on
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border hover:bg-muted',
                  )}
                >
                  {t(choice.label)}
                </button>
              );
            })}
          </div>
        </fieldset>
        <SettingsSaveBar
          type="submit"
          label={t(K.create)}
          enabled={ready && !isGuarding}
          pending={create.isPending}
          testId="apikey-create"
        />
      </form>
      {stepUpDialog}
    </SettingsPageSection>
  );
}

/**
 * A key row's actions: Rotate and Revoke — an expired key only Revoke, since magnozy-be refuses
 * to rotate it (C3, Round 2 #22); a turned-off key Turn on in place of Rotate, which magnozy-be
 * refuses too (Round 3 bug 34); a key whose creator outranks the caller neither, with who can
 * change it instead (`canManage: false`, C2, Round 2 #29).
 */
function KeyRowActions({
  apiKey,
  expired,
  disabled,
  isTurningOn,
  onTurnOn,
  onPick,
}: {
  apiKey: ApiKey;
  expired: boolean;
  disabled: boolean;
  isTurningOn: boolean;
  onTurnOn: () => void;
  onPick: (kind: 'rotate' | 'revoke') => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  if (apiKey.canManage === false) {
    return (
      <span
        className="text-muted-foreground max-w-48 text-end text-xs"
        data-testid={`apikey-locked-${apiKey.id}`}
      >
        {t(K.creatorOutranks)}
      </span>
    );
  }
  const main = apiKey.isTurnedOff ? (
    <Button
      variant="outline"
      className={ACTION_CLASS}
      aria-label={t(K.turnOnAria, { name: apiKey.name })}
      onClick={onTurnOn}
      isLoading={isTurningOn}
      data-testid={`apikey-turn-on-${apiKey.id}`}
    >
      {t(K.turnOn)}
    </Button>
  ) : (
    <Button
      variant="outline"
      className={ACTION_CLASS}
      aria-label={t(K.rotateAria, { name: apiKey.name })}
      onClick={() => onPick('rotate')}
      disabled={disabled}
      data-testid={`apikey-rotate-${apiKey.id}`}
    >
      {t(K.rotate)}
    </Button>
  );
  return (
    <>
      {expired ? null : main}
      <Button
        variant="outline"
        className={DANGER_ACTION_CLASS}
        aria-label={t(K.revokeAria, { name: apiKey.name })}
        onClick={() => onPick('revoke')}
        data-testid={`apikey-revoke-${apiKey.id}`}
      >
        {t(K.revoke)}
      </Button>
    </>
  );
}

/**
 * The notes under the key list: what a key can do (or who may change keys), why an expired key
 * has no Rotate, and that a turned-off key does not work.
 */
function KeysListNotes({
  canManage,
  anyExpired,
  anyToTurnOn,
}: {
  canManage: boolean;
  anyExpired: boolean;
  anyToTurnOn: boolean;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  return (
    <>
      <SettingsNote>{canManage ? t(K.roleNote) : t(K.readOnly)}</SettingsNote>
      {canManage && anyExpired ? (
        <SettingsNote data-testid="apikeys-expired-note">{t(K.expiredNote)}</SettingsNote>
      ) : null}
      {canManage && anyToTurnOn ? (
        <SettingsNote data-testid="apikeys-turned-off-note">
          {t(K.turnedOffNote)}
        </SettingsNote>
      ) : null}
    </>
  );
}

function KeysListSection({
  canManage,
  onRotated,
}: {
  canManage: boolean;
  onRotated: (key: ApiKeyWithSecret) => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatDate } = useLocaleFormat();
  const keys = useApiKeys();
  const rotate = useRotateApiKey();
  const revoke = useRevokeApiKey();
  const turnOn = useTurnOnApiKey();
  const { guard, isSteppingUp, stepUpDialog } = useStepUpGuard();
  const [dialog, setDialog] = useState<{ kind: 'rotate' | 'revoke'; key: ApiKey } | null>(
    null,
  );
  const now = useNow().getTime();
  const rows = oldestFirst(keys.rows);
  const day = (iso: string) => formatDate(iso, { dateStyle: 'medium' });
  const expiry = (key: ApiKey) => {
    if (!key.expiresAt) return t(K.neverExpires);
    const date = day(key.expiresAt);
    return isApiKeyExpired(key, now)
      ? t(K.expiredOn, { date })
      : t(K.expiresOn, { date });
  };

  /**
   * The row was read before the key expired (C3), was turned off (bug 34) or moved out of reach
   * (C2): says that line and reads the list again. `false` for any other failure.
   */
  const saidStale = (error: unknown): boolean => {
    const staleLine = STALE_ROW_LINES.get(apiErrorReasonOf(error));
    if (!staleLine) return false;
    notify.error(t(staleLine));
    Promise.resolve(keys.refetch()).catch(() => undefined);
    return true;
  };

  const runTurnOn = (id: string) =>
    turnOn.mutateAsync(id).catch((error: unknown) => {
      if (!saidStale(error)) reportError(error);
    });

  const runRotate = async () => {
    if (dialog?.kind !== 'rotate') return;
    const { id } = dialog.key;
    await guard(
      async () => {
        const next = await rotate.mutateAsync(id);
        setDialog(null);
        onRotated(next);
      },
      {
        onError: (error) => {
          if (saidStale(error)) setDialog(null);
          else reportError(error);
        },
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.rotateKey),
      },
    );
  };

  const runRevoke = async () => {
    if (dialog?.kind !== 'revoke') return;
    const target = dialog.key;
    try {
      await revoke.mutateAsync(target.id);
    } catch (error) {
      // The revoke says its own failures (`useRevokeApiKey` toasts none). Out of reach since the
      // list was read (C2): its line, then the list again; anything else keeps the confirm open.
      if (!saidStale(error)) {
        notifyError(error);
        throw error;
      }
    }
    setDialog(null);
  };

  return (
    <SettingsPageSection title={t(K.listTitle)} data-testid="apikeys-list-section">
      {keys.isPending ? <PanelSkeleton testId="apikeys-loading" /> : null}
      {keys.isError ? (
        <div className="mt-3" data-testid="apikeys-error">
          <RetryError
            message={t(SETTINGS_KEYS.panels.integrations.apiKeysLoadFailed)}
            onRetry={keys.refetch}
            isRetrying={keys.isFetching}
          />
        </div>
      ) : null}
      {keys.isSuccess && rows.length === 0 ? (
        <SettingsEmpty data-testid="apikeys-empty">{t(K.empty)}</SettingsEmpty>
      ) : null}
      {rows.length > 0 ? (
        <SettingsRows data-testid="apikeys-list">
          {rows.map((key) => (
            <SettingsRow
              key={key.id}
              data-testid="apikey-row"
              tile={<SettingsTile index={3} icon={Key} />}
              title={<span dir="auto">{key.name}</span>}
              sub={
                <span dir="ltr" className="font-mono text-[0.75rem]">
                  {t(K.rowSub, {
                    prefix: key.prefix,
                    added: day(key.createdAt),
                    expiry: expiry(key),
                  })}
                </span>
              }
              tags={
                key.isTurnedOff ? (
                  <span
                    data-slot="pill"
                    data-testid={`apikey-turned-off-${key.id}`}
                    className="bg-muted text-muted-foreground rounded-full px-2 text-[0.6875rem] leading-4.5 font-bold"
                  >
                    {t(K.turnedOff)}
                  </span>
                ) : null
              }
              actions={
                canManage ? (
                  <KeyRowActions
                    apiKey={key}
                    expired={isApiKeyExpired(key, now)}
                    disabled={isSteppingUp}
                    isTurningOn={turnOn.isPending && turnOn.variables === key.id}
                    onTurnOn={() => void runTurnOn(key.id)}
                    onPick={(kind) => setDialog({ kind, key })}
                  />
                ) : null
              }
            />
          ))}
        </SettingsRows>
      ) : null}
      <LoadMoreRow
        paging={keys}
        label={t(SETTINGS_KEYS.panels.integrations.loadMore)}
        testId="apikeys-load-more"
        className="mt-3"
      />
      <KeysListNotes
        canManage={canManage}
        anyExpired={rows.some((key) => isApiKeyExpired(key, now))}
        anyToTurnOn={rows.some((key) => key.isTurnedOff && !isApiKeyExpired(key, now))}
      />
      <SettingsConfirm
        open={dialog?.kind === 'rotate'}
        onOpenChange={(open) => !open && setDialog(null)}
        icon={Check}
        tone={3}
        title={t(K.rotateTitle, { name: dialog?.key.name ?? '' })}
        body={t(K.rotateBody, { name: dialog?.key.name ?? '' })}
        primaryLabel={t(K.rotateConfirm)}
        onPrimary={runRotate}
        secondaryLabel={t(K.cancel)}
        testId="apikey-rotate-confirm"
      />
      <SettingsConfirm
        open={dialog?.kind === 'revoke'}
        onOpenChange={(open) => !open && setDialog(null)}
        title={t(K.revokeTitle, { name: dialog?.key.name ?? '' })}
        body={t(K.revokeBody)}
        primaryLabel={t(K.revokeConfirm)}
        danger
        onPrimary={runRevoke}
        secondaryLabel={t(K.cancel)}
        testId="apikey-revoke-confirm"
      />
      {stepUpDialog}
    </SettingsPageSection>
  );
}

/** The one-time secret (D64): locked — no ×, no overlay, no Esc — until "Copy and close". */
function SecretDialog({
  shown,
  onClose,
}: {
  shown: ShownSecret | null;
  onClose: () => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const copyAndClose = async () => {
    if (!shown) return;
    const ok = await copySensitiveText(shown.key.secret);
    if (ok) notify.success(t(K.copied));
    else notify.error(t(K.copyFailed));
    onClose();
  };
  return (
    <SettingsConfirm
      open={shown !== null}
      onOpenChange={() => undefined}
      locked
      icon={Key}
      tone={3}
      title={
        shown?.rotated
          ? t(K.secretTitleRotated, { name: shown.key.name })
          : t(K.secretTitleNew)
      }
      body={t(K.secretBody)}
      primaryLabel={t(K.copyClose)}
      onPrimary={copyAndClose}
      secondaryLabel={null}
      testId="apikey-secret"
    >
      <pre
        dir="ltr"
        className="bg-muted overflow-x-auto rounded-md border px-3 py-2.5 font-mono text-[0.8125rem] break-all whitespace-pre-wrap select-all"
        data-testid="apikey-secret-value"
      >
        {shown?.key.secret}
      </pre>
    </SettingsConfirm>
  );
}
