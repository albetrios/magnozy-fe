import { Link, useParams } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import {
  type AppIcon,
  ArrowRight,
  MessageCircle,
  MessageSquare,
  Zap,
} from '@/shared/icons/index.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import type { ContactDetail } from '../../../shared/audience-contracts.ts';
import { automationHref } from '../../../shared/audience-links.ts';
import { ContactSection } from '../ContactSection/index.ts';

const KEYS = AUDIENCE_KEYS.contact.activity;

/** One label → value row. */
function Row({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <div className="border-border flex items-center justify-between gap-3 border-t py-2 first:border-t-0">
      <span className="text-muted-foreground text-body">{label}</span>
      {href ? (
        <Link
          to={href}
          className="text-link hover:text-link-hover text-body truncate font-semibold"
        >
          {value}
        </Link>
      ) : (
        <span className="text-body truncate font-semibold">{value}</span>
      )}
    </div>
  );
}

/** One stat tile. */
function Stat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: AppIcon;
}) {
  return (
    <div data-slot="stat" className="bg-muted/60 rounded-xl px-3 py-2">
      <Icon aria-hidden className="text-muted-foreground size-3.5" />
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
  const { formatNumber } = useLocaleFormat();
  // The design's short "8d ago" / "2h ago" (contact-detail.md › Activity).
  const ago = (iso: string) => formatAgo(iso, formatNumber);
  const params: Record<string, string | undefined> = useParams({ strict: false });
  const source = contact.first_automation;
  return (
    <ContactSection title={t(KEYS.title)}>
      <Row
        label={t(KEYS.source)}
        value={source?.name ?? t(KEYS.none)}
        href={
          source ? automationHref(params.organizationSlug ?? '', source.id) : undefined
        }
      />
      <Row label={t(KEYS.firstSeen)} value={ago(contact.first_seen_at)} />
      <Row label={t(KEYS.lastActivity)} value={ago(contact.last_message_received_at)} />
      <Row
        label={t(KEYS.inFlow)}
        value={contact.current_automation?.name ?? t(KEYS.notInFlow)}
      />
      <div className="grid grid-cols-2 gap-2 pt-2">
        <Stat
          icon={MessageCircle}
          label={t(KEYS.messagesSent)}
          value={formatNumber(contact.counts.messages_sent)}
        />
        <Stat
          icon={MessageSquare}
          label={t(KEYS.comments)}
          value={formatNumber(contact.counts.comments)}
        />
        <Stat
          icon={ArrowRight}
          label={t(KEYS.linkClicks)}
          value={formatNumber(contact.counts.link_clicks)}
        />
        <Stat
          icon={Zap}
          label={t(KEYS.automationsTriggered)}
          value={formatNumber(contact.counts.automations_triggered)}
        />
      </div>
    </ContactSection>
  );
}
