import { useTranslation } from 'react-i18next';

import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import type { ContactDetail } from '../../../shared/audience-contracts.ts';
import { ContactSection } from '../ContactSection/index.ts';

const KEYS = AUDIENCE_KEYS.contact.activity;

/** One label → value row. */
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border flex items-center justify-between gap-3 border-t py-2 first:border-t-0">
      <span className="text-muted-foreground text-body">{label}</span>
      <span className="truncate font-semibold">{value}</span>
    </div>
  );
}

/** One stat tile. */
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div data-slot="stat" className="bg-muted/60 rounded-xl px-3 py-2">
      <p className="font-heading text-2xl font-extrabold">{value}</p>
      <p className="text-muted-foreground text-caption">{label}</p>
    </div>
  );
}

/**
 * Activity (contact-detail.md › Activity): source automation, first
 * interaction, last activity, the flow they are in, and four stat tiles.
 */
export function ContactActivity({ contact }: { contact: ContactDetail }) {
  const { t } = useTranslation(AUDIENCE_NS);
  const { formatRelativeTime, formatNumber } = useLocaleFormat();
  return (
    <ContactSection title={t(KEYS.title)}>
      <Row
        label={t(KEYS.source)}
        value={contact.first_automation?.name ?? t(KEYS.none)}
      />
      <Row label={t(KEYS.firstSeen)} value={formatRelativeTime(contact.first_seen_at)} />
      <Row
        label={t(KEYS.lastActivity)}
        value={formatRelativeTime(contact.last_message_received_at)}
      />
      <Row
        label={t(KEYS.inFlow)}
        value={contact.current_automation?.name ?? t(KEYS.notInFlow)}
      />
      <div className="grid grid-cols-2 gap-2 pt-2">
        <Stat
          label={t(KEYS.messagesSent)}
          value={formatNumber(contact.counts.messages_sent)}
        />
        <Stat label={t(KEYS.comments)} value={formatNumber(contact.counts.comments)} />
        <Stat
          label={t(KEYS.linkClicks)}
          value={formatNumber(contact.counts.link_clicks)}
        />
        <Stat
          label={t(KEYS.automationsTriggered)}
          value={formatNumber(contact.counts.automations_triggered)}
        />
      </div>
    </ContactSection>
  );
}
