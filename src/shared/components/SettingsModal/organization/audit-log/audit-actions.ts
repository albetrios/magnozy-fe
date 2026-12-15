import { SETTINGS_KEYS } from '@/shared/components/SettingsModal/settings.constants.ts';
import {
  type AppIcon,
  CreditCard,
  Key,
  LinkIcon,
  Megaphone,
  Settings,
  Users,
  Zap,
} from '@/shared/icons/index.ts';

const A = SETTINGS_KEYS.panels.auditLog.actions;

/** How one audit row looks (D65): its family's icon and pastel, and its title key. */
export interface AuditLook {
  icon: AppIcon;
  tone: number;
  title: string;
}

const AUTOMATION = { icon: Zap, tone: 2 };
const PEOPLE = { icon: Users, tone: 0 };
const ACCOUNT = { icon: LinkIcon, tone: 4 };
const BILLING = { icon: CreditCard, tone: 1 };
const KEYS = { icon: Key, tone: 3 };
const BROADCAST = { icon: Megaphone, tone: 4 };
const OTHER = { icon: Settings, tone: 4 };

/**
 * magnozy-be's audit `action` codes (recordScopedAuditEvent call sites) onto the SR's
 * audit_action wording (schema-routes.md:1043–1051). Anything else falls back by family.
 */
const ACTIONS: Readonly<Record<string, AuditLook>> = {
  'app.automation.create': { ...AUTOMATION, title: A.automationCreated },
  'app.automation.update': { ...AUTOMATION, title: A.automationEdited },
  'app.automation.go_live': { ...AUTOMATION, title: A.automationLive },
  'app.automation.pause': { ...AUTOMATION, title: A.automationPaused },
  'app.automation.delete': { ...AUTOMATION, title: A.automationDeleted },
  'tenancy.membership.create': { ...PEOPLE, title: A.memberInvited },
  'tenancy.membership_invitation.accept': { ...PEOPLE, title: A.memberJoined },
  'tenancy.membership.update': { ...PEOPLE, title: A.memberRoleChanged },
  'tenancy.membership.delete': { ...PEOPLE, title: A.memberRemoved },
  'tenancy.membership.leave': { ...PEOPLE, title: A.memberLeft },
  'tenancy.membership.transfer_ownership': { ...PEOPLE, title: A.ownershipTransferred },
  'app.channel_account.connect': { ...ACCOUNT, title: A.accountConnected },
  'app.channel_connection.connect': { ...ACCOUNT, title: A.accountConnected },
  'app.channel_account.disconnect': { ...ACCOUNT, title: A.accountRemoved },
  'app.channel_connection.disconnect': { ...ACCOUNT, title: A.accountRemoved },
  'billing.subscription.change_plan': { ...BILLING, title: A.planChanged },
  'billing.subscription.create': { ...BILLING, title: A.planStarted },
  'billing.subscription.cancel': { ...BILLING, title: A.planCancelled },
  'billing.payment_method.set_default': { ...BILLING, title: A.cardUpdated },
  'organization.api_key.create': { ...KEYS, title: A.keyCreated },
  'organization.api_key.revoke': { ...KEYS, title: A.keyRevoked },
  'organization.api_key.rotate': { ...KEYS, title: A.keyRotated },
  'app.broadcast.send': { ...BROADCAST, title: A.broadcastSent },
  'app.broadcast.cancel': { ...BROADCAST, title: A.broadcastCancelled },
};

const FAMILIES: readonly [string, Omit<AuditLook, 'title'>][] = [
  ['app.automation', AUTOMATION],
  ['tenancy.membership', PEOPLE],
  ['app.channel_', ACCOUNT],
  ['billing.', BILLING],
  ['organization.api_key', KEYS],
  ['app.broadcast', BROADCAST],
];

/**
 * Pure: how an audit log row looks for an action — its exact entry, else its family's
 * icon and tone with the generic title.
 */
export function auditLook(action: string): AuditLook {
  const exact = ACTIONS[action];
  if (exact) return exact;
  const family = FAMILIES.find(([prefix]) => action.startsWith(prefix))?.[1] ?? OTHER;
  return { ...family, title: A.other };
}
