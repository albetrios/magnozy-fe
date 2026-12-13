import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TonePill } from '@/shared/components/Cells/TonePill/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  type AppIcon,
  Copy,
  Heart,
  Mail,
  Phone,
  UserPlus,
} from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import type { ContactDetail } from '../../../shared/audience-contracts.ts';
import { CONTACT_TEST_IDS } from '../../contact-id.constants.ts';
import { ContactSection } from '../ContactSection/index.ts';

const KEYS = AUDIENCE_KEYS.contact;

/** One relationship as a pill: green when true, plain when false, faint when unknown. */
function RelationshipPill({
  value,
  icon: Icon,
  yes,
  no,
}: {
  value: boolean | null;
  icon: AppIcon;
  yes: string;
  no: string;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  let label = value ? yes : no;
  if (value === null) label = `${yes}: ${t(KEYS.relationship.unknown)}`;
  return (
    <TonePill tone={value ? 'sage' : 'neutral'} icon={<Icon aria-hidden />}>
      {label}
    </TonePill>
  );
}

/** An email or phone row: its 34px tile, the value or "Not shared", and Copy. */
function DetailRow({
  icon: Icon,
  label,
  value,
  copyLabel,
  copiedMessage,
  testId,
  tileClassName,
  className,
}: {
  icon: AppIcon;
  label: string;
  value: string | null;
  copyLabel: string;
  copiedMessage: string;
  testId: string;
  tileClassName: string;
  className?: string;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  return (
    <div className={cn('flex items-center gap-3 py-1.5', className)}>
      <span
        aria-hidden
        className={cn(
          'flex size-8.5 flex-none items-center justify-center rounded-sm',
          value ? tileClassName : 'bg-muted text-muted-foreground',
        )}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-muted-foreground text-caption">{label}</p>
        <p
          className={cn(
            'truncate text-sm font-semibold',
            !value && 'text-muted-foreground font-normal',
          )}
        >
          {value ?? t(KEYS.details.notShared)}
        </p>
      </div>
      {value ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={copyLabel}
          data-testid={testId}
          onClick={() => {
            void navigator.clipboard
              .writeText(value)
              .then(() => notify.success(copiedMessage));
          }}
        >
          <Copy aria-hidden />
        </Button>
      ) : null}
    </div>
  );
}

/**
 * The relationship pills and Contact details (contact-detail.md): Follows you /
 * You follow them, then Email and Phone with Copy.
 */
export function ContactDetails({ contact }: { contact: ContactDetail }) {
  const { t } = useTranslation(AUDIENCE_NS);
  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        <RelationshipPill
          value={contact.is_following_account}
          icon={UserPlus}
          yes={t(KEYS.relationship.followsYou)}
          no={t(KEYS.relationship.notFollowsYou)}
        />
        <RelationshipPill
          value={contact.is_followed_by_account}
          icon={Heart}
          yes={t(KEYS.relationship.youFollow)}
          no={t(KEYS.relationship.notYouFollow)}
        />
      </div>
      <ContactSection title={t(KEYS.details.title)}>
        <DetailRow
          icon={Mail}
          label={t(KEYS.details.email)}
          value={contact.email}
          copyLabel={t(KEYS.details.copyEmail)}
          copiedMessage={t(KEYS.details.emailCopied)}
          testId={CONTACT_TEST_IDS.copyEmail}
          tileClassName="bg-tone-mint text-tone-mint-foreground"
        />
        <DetailRow
          icon={Phone}
          label={t(KEYS.details.phone)}
          value={contact.phone}
          copyLabel={t(KEYS.details.copyPhone)}
          copiedMessage={t(KEYS.details.phoneCopied)}
          testId={CONTACT_TEST_IDS.copyPhone}
          tileClassName="bg-tone-sky text-tone-sky-foreground"
          // The prototype's hairline between Email and Phone.
          className="border-border mt-1.5 border-t pt-3"
        />
      </ContactSection>
    </>
  );
}
