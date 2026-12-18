import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { queryClient } from '@/core/http/queryClient.ts';
import { SettingsConfirm } from '@/shared/components/SettingsModal/parts/index.ts';
import { SettingsField } from '@/shared/components/SettingsModal/parts/SettingsField.tsx';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { StepUpDialog, useStepUpGuard } from '@/shared/components/StepUpDialog/index.ts';
import { TotpCodeInput } from '@/shared/components/TotpCodeInput/index.ts';
import { Input } from '@/shared/components/ui/input.tsx';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import { Mail } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { meContextQueryKey } from '@/shared/tenancy/me-context.ts';

import {
  cancelEmailChange,
  changeEmailSchema,
  confirmEmailChange,
  requestEmailChange,
} from './change-email-api.ts';

const K = SETTINGS_KEYS.panels.account.changeEmail;
const CODE_LENGTH = 6;

/**
 * Change email (D57; md:settings-account.md:208): the new address and "Send code",
 * then the 6-digit code from the new inbox. magnozy-be confirms with a code, not a
 * link (`auth.routes.ts:580–620`), so the second step asks for it. Opening it shows
 * "Confirm it's you" first (prototype order, D54), then the new-address card; the
 * request still runs through `useStepUpGuard` in case that step-up has gone stale.
 */
export function ChangeEmailDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const { guard, stepUpDialog } = useStepUpGuard();
  const [verified, setVerified] = useState(false);
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const parsed = changeEmailSchema.safeParse({ email });

  const close = (next: boolean) => {
    if (!next && step === 'code') void cancelEmailChange().catch(() => undefined);
    if (!next) {
      setVerified(false);
      setStep('email');
      setEmail('');
      setCode('');
      setError(null);
    }
    onOpenChange(next);
  };

  const send = () =>
    guard(
      async () => {
        if (!parsed.success) return;
        await requestEmailChange(parsed.data.email);
        setError(null);
        setStep('code');
      },
      {
        allowEmailCode: true,
        onError: (e) => setError(mapFrontendError(e)),
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.changeEmail),
      },
    );

  // A refused code is magnozy-be's `400` (`code_wrong`, `code_expired`, `code_used_up`) —
  // never a `401`, so the person stays signed in and one wrong code is one try (#5). Said
  // under the code box through the shared reason mapping; the card stays open.
  const confirm = async () => {
    try {
      await confirmEmailChange(code);
      notify.success(t(K.changed));
      await queryClient.invalidateQueries({ queryKey: meContextQueryKey });
      setStep('email');
      setVerified(false);
      onOpenChange(false);
    } catch (e) {
      setError(mapFrontendError(e));
      throw e;
    }
  };

  return (
    <>
      <StepUpDialog
        open={open && !verified}
        onOpenChange={(next) => !next && close(false)}
        allowEmailCode
        action={t(SETTINGS_KEYS.security.stepUp.actions.changeEmail)}
        onVerified={() => setVerified(true)}
      />
      <SettingsConfirm
        open={open && verified}
        onOpenChange={close}
        icon={Mail}
        tone={4}
        title={step === 'email' ? t(K.title) : t(K.codeTitle)}
        body={
          step === 'email'
            ? t(K.body)
            : t(K.codeBody, { email: parsed.data?.email ?? email })
        }
        primaryLabel={step === 'email' ? t(K.send) : t(K.confirm)}
        primaryEnabled={step === 'email' ? parsed.success : code.length === CODE_LENGTH}
        onPrimary={step === 'email' ? send : confirm}
        secondaryLabel={t(K.cancel)}
        testId="change-email"
      >
        {step === 'email' ? (
          <SettingsField label={t(K.label)} htmlFor="change-email-input" error={error}>
            <Input
              id="change-email-input"
              type="email"
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              data-testid="change-email-input"
            />
          </SettingsField>
        ) : (
          <SettingsField label={t(K.codeLabel)} htmlFor="change-email-code" error={error}>
            <TotpCodeInput
              id="change-email-code"
              value={code}
              onChange={setCode}
              invalid={!!error}
              aria-label={t(K.codeLabel)}
              testId="change-email-code"
            />
          </SettingsField>
        )}
      </SettingsConfirm>
      {stepUpDialog}
    </>
  );
}
