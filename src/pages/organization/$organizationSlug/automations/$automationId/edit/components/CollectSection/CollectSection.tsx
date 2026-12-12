import { useTranslation } from 'react-i18next';

import { notify } from '@/shared/notify/index.ts';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { BUILDER_LIMITS } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { ChipInput } from '../ChipInput/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';
import { SwitchRow } from '../SwitchRow/index.ts';

/**
 * "Ask for their email or phone" (data capture): each on its own switch with up to 10
 * wordings, one picked each time; email is asked first, then phone.
 */
export function CollectSection({ onHover }: { onHover?: SectionHover }) {
  const { t } = useTranslation(BUILDER_NS);
  const [emailOn, setEmailOn] = useBuilderField('emailOn');
  const [emails, setEmails] = useBuilderField('emailWordings');
  const [phoneOn, setPhoneOn] = useBuilderField('phoneOn');
  const [phones, setPhones] = useBuilderField('phoneWordings');
  const chips = (
    value: string[],
    onChange: (next: string[]) => void,
    testId: string,
    label: string,
  ) => (
    <ChipInput
      value={value}
      onChange={onChange}
      label={label}
      placeholder={t(KEYS.collect.placeholder)}
      removeLabel={() => t(KEYS.collect.remove)}
      max={BUILDER_LIMITS.wordings}
      maxLength={BUILDER_LIMITS.wording}
      onDuplicate={() => notify.info(t(KEYS.toast.duplicateWord))}
      testId={testId}
    />
  );
  return (
    <SectionShell
      step="collect"
      title={t(KEYS.collect.title)}
      help={t(KEYS.collect.help)}
      onHover={onHover}
    >
      <SwitchRow
        label={t(KEYS.collect.email)}
        checked={emailOn}
        onCheckedChange={setEmailOn}
        testId="builder-email-switch"
      />
      {emailOn
        ? chips(emails, setEmails, 'builder-email-wordings', t(KEYS.collect.email))
        : null}
      <SwitchRow
        label={t(KEYS.collect.phone)}
        checked={phoneOn}
        onCheckedChange={setPhoneOn}
        testId="builder-phone-switch"
      />
      {phoneOn
        ? chips(phones, setPhones, 'builder-phone-wordings', t(KEYS.collect.phone))
        : null}
      {emailOn && phoneOn ? (
        <p className="text-muted-foreground text-[0.78125rem]">{t(KEYS.collect.order)}</p>
      ) : null}
    </SectionShell>
  );
}
