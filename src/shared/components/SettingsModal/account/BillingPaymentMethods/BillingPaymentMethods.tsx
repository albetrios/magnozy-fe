import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  readStripeBillingReturnParams,
  stripeReturnCleanupNavigation,
} from '@/lib/billing/stripe-return.ts';
import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import i18n from '@/lib/i18n/i18n.ts';
import { cn } from '@/lib/utils.ts';
import * as billingApi from '@/shared/api/billing-api.ts';
import type { BillingPaymentMethod } from '@/shared/api/billing-contracts.ts';
import { billingQueryKeys } from '@/shared/api/billing-query-keys.ts';
import { isStripeEnabled } from '@/shared/billing/stripe-config.ts';
import { QueryBoundary } from '@/shared/components/QueryBoundary/index.ts';
import { addedCard } from '@/shared/components/SettingsModal/account/billing/added-card.ts';
import {
  BillingEmpty,
  BillingSection,
} from '@/shared/components/SettingsModal/account/billing/BillingBits.tsx';
import { cardName } from '@/shared/components/SettingsModal/account/billing/card-name.ts';
import {
  SettingsConfirm,
  settingsTileTone,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { StripePaymentForm } from '@/shared/components/StripePaymentForm/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { SectionErrorBoundary } from '@/shared/components/WidgetErrorBoundary/index.ts';
import { notifyError } from '@/shared/errors/errorHandler.ts';
import { useBillingPaymentMethods } from '@/shared/hooks/useBillingPaymentMethods/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { CreditCard, Plus } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { makeDefaultPaymentMethod, removePaymentMethod } from './payment-methods-api.ts';

/** One toast id for the add-card button — a retry replaces, never stacks. */
const ADD_METHOD_TOAST = 'billing-add-payment-method';

const METHOD_KEYS = SETTINGS_KEYS.panels.billing.paymentMethods;
const CARD_ADDED_TOAST = 'billing-card-added';

/** "08/28" — the card's expiry as it is printed on it. */
function expiry(method: BillingPaymentMethod): string {
  return `${String(method.expMonth).padStart(2, '0')}/${String(method.expYear).slice(-2)}`;
}

/** One saved card as the design's row: tile, name + Default, expiry, Make default, Remove. */
function PaymentMethodRow({
  method,
  index,
  canManage,
  busy,
  onMakeDefault,
  onRemove,
}: {
  method: BillingPaymentMethod;
  index: number;
  canManage: boolean;
  busy: boolean;
  onMakeDefault: () => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const name = cardName(method, t);
  return (
    <li
      data-slot="card"
      className="bg-card flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border px-6 py-4 max-md:px-3 max-md:py-2"
      data-testid={`billing-payment-method-${method.id}`}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex size-11.5 shrink-0 items-center justify-center rounded-xl',
          index % 2 === 0 ? '-rotate-5' : 'rotate-4',
          settingsTileTone(index % 2 === 0 ? 4 : 1),
        )}
      >
        <CreditCard className="size-5" />
      </span>
      <div className="min-w-0 flex-[1_1_12rem]">
        <p className="flex flex-wrap items-center gap-2">
          <span dir="auto" className="text-[0.9375rem] font-bold">
            {name}
          </span>
          {method.isDefault ? (
            <span
              data-slot="pill"
              className="bg-primary/10 text-primary rounded-full px-2 text-[0.6875rem] leading-4.5 font-bold"
            >
              {t(METHOD_KEYS.defaultBadge)}
            </span>
          ) : null}
        </p>
        <p className="text-muted-foreground font-mono text-xs">
          {t(METHOD_KEYS.expiresShort, { date: expiry(method) })}
        </p>
      </div>
      {canManage ? (
        <div className="flex flex-wrap gap-2 max-md:w-full max-md:[&>*]:flex-1">
          {method.isDefault ? null : (
            <Button
              variant="outline"
              className="min-h-10 rounded-lg"
              disabled={busy}
              onClick={onMakeDefault}
              data-testid="billing-payment-method-default"
            >
              {t(METHOD_KEYS.makeDefault)}
            </Button>
          )}
          <Button
            variant="outline"
            className="border-destructive-border text-destructive hover:bg-destructive-tint min-h-10 rounded-lg"
            disabled={busy}
            aria-label={t(METHOD_KEYS.removeLabel, { card: name })}
            onClick={onRemove}
            data-testid="billing-payment-method-remove"
          >
            {t(METHOD_KEYS.remove)}
          </Button>
        </div>
      ) : null}
    </li>
  );
}

/** The paid plan a last card is holding up: its name and the day it renews. */
interface PaidPlanOnFile {
  name: string;
  renewsOn: string;
}

/**
 * Remove a card: "Remove Visa ending 4242?" — or, when it is the last card on a paid plan,
 * "Keep one card on file" with "Add a card" (md:settings-billing.md "Card dialogs").
 */
function RemoveCardConfirm({
  target,
  methods,
  paidPlan,
  onClose,
  onAddCard,
  onRemoved,
}: {
  target: BillingPaymentMethod | null;
  methods: readonly BillingPaymentMethod[];
  paidPlan: PaidPlanOnFile | null;
  onClose: () => void;
  onAddCard: () => void;
  onRemoved: () => Promise<void>;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatDate } = useLocaleFormat();
  if (!target) return null;
  const others = methods.filter((method) => method.id !== target.id);
  if (paidPlan && others.length === 0) {
    return (
      <SettingsConfirm
        open
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        icon={CreditCard}
        tone={3}
        title={t(METHOD_KEYS.keepOneTitle)}
        body={t(METHOD_KEYS.keepOneBody, {
          plan: paidPlan.name,
          date: formatDate(paidPlan.renewsOn, { day: 'numeric', month: 'short' }),
        })}
        secondaryLabel={t(METHOD_KEYS.cancel)}
        primaryLabel={t(METHOD_KEYS.addACard)}
        onPrimary={() => {
          onClose();
          onAddCard();
        }}
        testId="billing-keep-card-dialog"
      />
    );
  }
  const name = cardName(target, t);
  const next = target.isDefault ? others[0] : undefined;
  return (
    <SettingsConfirm
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      danger
      title={t(METHOD_KEYS.removeTitle, { card: name })}
      body={
        next
          ? `${t(METHOD_KEYS.removeBody)} ${t(METHOD_KEYS.removeDefaultNote)}`
          : t(METHOD_KEYS.removeBody)
      }
      secondaryLabel={t(METHOD_KEYS.keepCard)}
      primaryLabel={t(METHOD_KEYS.removeCard)}
      onPrimary={async () => {
        try {
          await removePaymentMethod(target.id);
        } catch (error) {
          notifyError(error);
          throw error;
        }
        await onRemoved();
        notify.success(
          next
            ? t(METHOD_KEYS.toastRemovedDefault, { card: cardName(next, t) })
            : t(METHOD_KEYS.toastRemoved),
        );
        onClose();
      }}
      testId="billing-remove-card-dialog"
    />
  );
}

interface BillingPaymentMethodsProps {
  enabled?: boolean;
  canManage?: boolean;
  /** The paid plan in force, so the last card cannot be removed from under it. */
  paidPlan?: PaidPlanOnFile | null;
}

/**
 * Payment methods (md:settings-billing.md "Payment card row"): every saved card as its own row
 * with Make default and Remove, "Add payment method" at the heading (Stripe's in-app form), or
 * the dashed empty box. Cards come from the provider, so with payments off the box is empty.
 */
export function BillingPaymentMethods({
  enabled = true,
  canManage = false,
  paidPlan = null,
}: BillingPaymentMethodsProps) {
  const { t } = useTranslation(SETTINGS_NS);
  const [removeTarget, setRemoveTarget] = useState<BillingPaymentMethod | null>(null);
  const [defaultBusy, setDefaultBusy] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const orgId = useOrganizationStore((s) => s.organizationId);
  const query = useBillingPaymentMethods(enabled && isStripeEnabled());
  const [setupSecret, setSetupSecret] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  // Synchronous twin of `isAdding` — see handleAddPaymentMethod.
  const isAddingRef = useRef(false);
  /**
   * The setup request outlives this card when the user closes Settings
   * mid-flight. Its result must not be written into a component that is gone —
   * the toast still fires, because the failure is the user's news either way.
   */
  const isMountedRef = useRef(true);

  useEffect(() => {
    // Set on every run, not just the first: React re-runs mount effects (Strict
    // Mode does it immediately), and a cleanup that only ever flips this to
    // false would leave the card permanently "unmounted" to itself.
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  /** Re-reads the cards after a setup and says which one was added ("Visa ending 4242 added"). */
  const announceAddedCard = useCallback(async () => {
    const key = billingQueryKeys.paymentMethods(orgId);
    const before = queryClient.getQueryData<BillingPaymentMethod[]>(key);
    await queryClient.invalidateQueries({ queryKey: key }).catch(() => {
      /* best effort — the list refetches on next focus */
    });
    const card = addedCard(before, queryClient.getQueryData<BillingPaymentMethod[]>(key));
    notify.success(
      card
        ? t(METHOD_KEYS.toastAdded, { card: cardName(card, t) })
        : t(METHOD_KEYS.toastAddedGeneric),
      // One toast even when a Strict Mode re-run reads the Stripe return twice.
      { id: CARD_ADDED_TOAST },
    );
  }, [queryClient, orgId, t]);

  useEffect(() => {
    const { setupIntentClientSecret, redirectStatus } = readStripeBillingReturnParams();
    if (setupIntentClientSecret && redirectStatus === 'succeeded') {
      // Clear the return params through the router so its cached location stays
      // in sync (a raw replaceState would desync it) — keeping the settings hash,
      // or the modal this card lives in closes (`stripeReturnCleanupNavigation`).
      void navigate(stripeReturnCleanupNavigation());
      void announceAddedCard();
    } else if (setupIntentClientSecret) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from Stripe redirect params
      setSetupSecret(setupIntentClientSecret);
    }
  }, [navigate, announceAddedCard]);

  async function handleAddPaymentMethod() {
    // `isAdding` only disables the button after React re-renders, so a second
    // click in the same frame would open a second Stripe setup intent. This ref
    // flips synchronously, so the duplicate is dropped before the request.
    if (isAddingRef.current) return;
    isAddingRef.current = true;
    setIsAdding(true);
    try {
      const setup = await billingApi.createPaymentMethodSetup();
      if (!setup.clientSecret) {
        // A 200 with no secret is still "no form to fill in".
        notify.error(i18n.t(ERRORS_KEYS.api.unexpected, { ns: ERRORS_NS }), {
          id: ADD_METHOD_TOAST,
        });
      } else if (isMountedRef.current) {
        setSetupSecret(setup.clientSecret);
      }
    } catch (error) {
      // Was a bare try/finally: the button simply re-enabled, so a failed setup
      // looked exactly like a click that did nothing (SET-17).
      notifyError(error, { id: ADD_METHOD_TOAST });
    } finally {
      isAddingRef.current = false;
      if (isMountedRef.current) setIsAdding(false);
    }
  }

  async function refreshPaymentMethods() {
    setSetupSecret(null);
    await queryClient
      .invalidateQueries({ queryKey: billingQueryKeys.paymentMethods(orgId) })
      .catch(() => {
        /* best effort — the list refetches on next focus */
      });
  }

  async function makeDefault(method: BillingPaymentMethod) {
    setDefaultBusy(true);
    try {
      await makeDefaultPaymentMethod(method.id);
      await refreshPaymentMethods();
      notify.success(t(METHOD_KEYS.toastDefault));
    } catch (error) {
      notifyError(error);
    } finally {
      if (isMountedRef.current) setDefaultBusy(false);
    }
  }

  const live = enabled && isStripeEnabled();
  const empty = (
    <BillingEmpty
      icon={<CreditCard />}
      title={t(METHOD_KEYS.empty)}
      sub={t(METHOD_KEYS.emptySub)}
      testId="billing-payment-methods-empty"
    />
  );

  let content: ReactNode = empty;
  if (setupSecret) {
    // Stripe Elements is third-party and mounts an iframe: a throw in
    // there costs the card form, not the whole billing panel.
    content = (
      <SectionErrorBoundary
        title={i18n.t(ERRORS_KEYS.widget.payment, { ns: ERRORS_NS })}
        testId="billing-payment-form-error"
      >
        <StripePaymentForm
          clientSecret={setupSecret}
          intent="setup"
          onCancel={() => setSetupSecret(null)}
          onComplete={() => {
            setSetupSecret(null);
            void announceAddedCard();
          }}
        />
      </SectionErrorBoundary>
    );
  } else if (live) {
    content = (
      <QueryBoundary query={query} errorMessage={t(METHOD_KEYS.loadFailed)}>
        {(methods) =>
          methods.length > 0 ? (
            <>
              <ul
                className="flex flex-col gap-2"
                data-testid="billing-payment-methods-list"
              >
                {methods.map((method, index) => (
                  <PaymentMethodRow
                    key={method.id}
                    method={method}
                    index={index}
                    canManage={canManage}
                    busy={defaultBusy}
                    onMakeDefault={() => void makeDefault(method)}
                    onRemove={() => setRemoveTarget(method)}
                  />
                ))}
              </ul>
              <RemoveCardConfirm
                target={removeTarget}
                methods={methods}
                paidPlan={paidPlan}
                onClose={() => setRemoveTarget(null)}
                onAddCard={() => void handleAddPaymentMethod()}
                onRemoved={refreshPaymentMethods}
              />
            </>
          ) : (
            empty
          )
        }
      </QueryBoundary>
    );
  }

  return (
    <BillingSection
      testId="billing-payment-methods-card"
      title={t(METHOD_KEYS.title)}
      sub={t(METHOD_KEYS.description)}
      action={
        canManage && live && !setupSecret ? (
          <Button
            type="button"
            variant="outline"
            className="min-h-11 rounded-lg border-[1.5px] font-bold"
            disabled={isAdding}
            onClick={() => void handleAddPaymentMethod()}
            data-testid="billing-add-payment-method"
          >
            <Plus aria-hidden className="size-4" />
            {isAdding ? t(METHOD_KEYS.adding) : t(METHOD_KEYS.add)}
          </Button>
        ) : undefined
      }
    >
      {content}
    </BillingSection>
  );
}
