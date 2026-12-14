import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import type { Member } from '@/shared/api/organization-contracts.ts';
import {
  type RoleKey,
  roleLook,
} from '@/shared/components/SettingsModal/account/account-roles.ts';
import {
  initialsOf,
  ROLE_ORDER,
} from '@/shared/components/SettingsModal/organization/members/members-logic.ts';
import {
  ROLE_MATRIX,
  roleScore,
} from '@/shared/components/SettingsModal/organization/roles/roles-matrix.ts';
import {
  SettingsEmpty,
  SettingsNote,
  SettingsPageBody,
  SettingsPageSection,
  settingsTileTone,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import { SettingsSectionHeader } from '@/shared/components/SettingsModal/SettingsPanelShell.tsx';
import { Button } from '@/shared/components/ui/button.tsx';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import { useMembers } from '@/shared/hooks/useMembers/index.ts';
import { usePlatformRoles } from '@/shared/hooks/useRoles/index.ts';
import { ArrowRight, Check, Lock } from '@/shared/icons/index.ts';

const R = SETTINGS_KEYS.panels.roles.page;
/** Every permission line in matrix order, one pip each in the summary. */
const ALL_PERMISSIONS = ROLE_MATRIX.flatMap((group) => group.permissions);
const P = SETTINGS_KEYS.panels.members.page;

const ROLE_LABEL: Record<RoleKey, string> = {
  owner: P.roleOwner,
  admin: P.roleAdmin,
  editor: P.roleEditor,
  viewer: P.roleViewer,
};
const ROLE_TAGLINE: Record<RoleKey, string> = {
  owner: R.taglineOwner,
  admin: R.taglineAdmin,
  editor: R.taglineEditor,
  viewer: R.taglineViewer,
};
const ROLE_WHAT: Record<RoleKey, string> = {
  owner: R.whatOwner,
  admin: R.whatAdmin,
  editor: R.whatEditor,
  viewer: R.whatViewer,
};
const ROLE_PLURAL: Record<RoleKey, string> = {
  owner: R.pluralOwner,
  admin: R.pluralAdmin,
  editor: R.pluralEditor,
  viewer: R.pluralViewer,
};
const ROLE_FILL: Record<RoleKey, string> = {
  owner: 'bg-tone-butter',
  admin: 'bg-tone-lavender',
  editor: 'bg-tone-mint',
  viewer: 'bg-tone-sky',
};
/** The picked card's hard shadow takes its role's colour (H:7750, the green under Editor). */
const ROLE_GLOW: Record<RoleKey, string> = {
  owner: 'shadow-[3px_4px_0_var(--color-tone-butter-border)]',
  admin: 'shadow-[3px_4px_0_var(--color-tone-lavender-border)]',
  editor: 'shadow-[3px_4px_0_var(--color-tone-mint-border)]',
  viewer: 'shadow-[3px_4px_0_var(--color-tone-sky-border)]',
};

/** Joined members grouped by fixed role (owner flag first, else the role's system name). */
function usePeopleByRole(): Record<RoleKey, Member[]> {
  const members = useMembers();
  const { roles } = usePlatformRoles();
  const out: Record<RoleKey, Member[]> = { owner: [], admin: [], editor: [], viewer: [] };
  for (const member of members.rows) {
    if (member.status === 'invited') continue;
    const key = member.isOwner
      ? 'owner'
      : roleLook(roles.find((role) => role.id === member.roleId)?.name).key;
    if (key) out[key].push(member);
  }
  return out;
}

/**
 * Settings › Roles (L46; H:7744–7772, D17): the four fixed roles as picker cards (sticker,
 * tagline, count and faces), then a read-only matrix of what the picked one can do — score,
 * pips, three groups with an allowed / locked mark and the four role dots per line — and
 * who holds it. No custom roles: creating, editing and deleting roles is gone.
 */
export function OrganizationRolesPanel() {
  const { t } = useTranslation(SETTINGS_NS);
  const navigate = useNavigate();
  const { data: meContext } = useMeContext();
  const [picked, setPicked] = useState<RoleKey>('editor');
  const people = usePeopleByRole();
  const score = roleScore(picked);
  const who = people[picked];

  const toMembers = () =>
    void navigate({
      to: '.',
      hash: settingsHash('organization', 'members'),
      search: (prev) => prev,
      replace: true,
    });

  return (
    <div data-testid="settings-section-org-roles">
      <SettingsSectionHeader section="roles" />
      <SettingsPageBody>
        <fieldset
          aria-label={t(R.pickLabel)}
          className="m-0 grid min-w-auto grid-cols-4 gap-3 border-0 p-0 max-lg:grid-cols-2"
          data-testid="roles-cards"
        >
          {ROLE_ORDER.map((key, i) => {
            const on = key === picked;
            const look = roleLook(key);
            const Icon = look.icon;
            const count = people[key].length;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => setPicked(key)}
                data-testid={`roles-card-${key}`}
                className={cn(
                  'flex flex-col items-start overflow-hidden rounded-2xl border-[1.5px] p-3 text-start transition-colors',
                  on
                    ? cn(
                        'border-foreground bg-foreground text-background',
                        ROLE_GLOW[key],
                      )
                    : 'bg-card border-border hover:border-border-strong',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'inline-flex size-12 items-center justify-center rounded-lg',
                    settingsTileTone(look.tone),
                    i % 2 ? 'rotate-5' : '-rotate-6',
                  )}
                >
                  <Icon className="size-5.5" />
                </span>
                <span className="font-heading mt-2.5 text-[1.0625rem] leading-tight font-extrabold">
                  {t(ROLE_LABEL[key])}
                </span>
                <span
                  className={cn(
                    'mt-0.5 w-full overflow-hidden text-[0.8125rem] whitespace-nowrap',
                    on ? 'text-background/75' : 'text-muted-foreground',
                  )}
                >
                  {t(ROLE_TAGLINE[key])}
                </span>
                <span className="mt-2.5 flex w-full items-center gap-2">
                  {/* No faces, no gap: "0 members" starts the line (H:7752 faces is empty). */}
                  {count > 0 ? (
                    <span className="flex ps-1.5" aria-hidden="true">
                      {people[key].slice(0, 3).map((member, j) => (
                        <span
                          key={member.id}
                          data-slot="pill"
                          className={cn(
                            '-ms-1.5 inline-flex size-6 items-center justify-center rounded-full border-2 text-[0.5625rem] font-extrabold',
                            on ? 'border-foreground' : 'border-card',
                            settingsTileTone(j + 1),
                          )}
                        >
                          {initialsOf(member.name, member.email)}
                        </span>
                      ))}
                    </span>
                  ) : null}
                  <span className="font-mono text-[0.75rem]">
                    {t(R.members, { count })}
                  </span>
                </span>
              </button>
            );
          })}
        </fieldset>

        <SettingsPageSection
          title={t(ROLE_WHAT[picked])}
          data-testid="roles-matrix"
          action={
            <span className="text-muted-foreground flex items-center gap-2.5 font-mono text-[0.75rem]">
              {t(R.summary, { count: score.allowed, total: score.total })}
              <span className="flex gap-1" aria-hidden="true">
                {ALL_PERMISSIONS.map((permission) => (
                  <span
                    key={permission.label}
                    className={cn(
                      'h-3.5 w-1.75 rounded-xs',
                      permission.roles.includes(picked) ? ROLE_FILL[picked] : 'bg-border',
                    )}
                  />
                ))}
              </span>
            </span>
          }
        >
          {ROLE_MATRIX.map((group) => (
            <div key={group.label} className="mt-4">
              <h3 className="text-muted-foreground font-mono text-[0.6875rem] tracking-[0.08em] uppercase">
                {t(group.label)}
              </h3>
              <ul>
                {group.permissions.map((permission, i) => {
                  const ok = permission.roles.includes(picked);
                  return (
                    <li
                      key={permission.label}
                      className={cn(
                        // H:7765 — 32px mark, label over its state line; the measured pitch is ~47px.
                        'flex items-center gap-3 py-1.5',
                        i > 0 && 'border-muted border-t',
                      )}
                    >
                      <span
                        className={cn(
                          'inline-flex size-8 shrink-0 items-center justify-center rounded-md',
                          ok
                            ? 'bg-tone-mint text-tone-sage-foreground'
                            : 'bg-muted text-disabled',
                        )}
                      >
                        {ok ? (
                          // The design's allowed mark (H:7764): a 16px check in the tile's dark green
                          // (#0B4A2E ≈ the sage ink), at fwIcon's stroke 2. The stroke rides
                          // `--icon-stroke`: index.css's `svg.lucide` rule beats the strokeWidth prop.
                          <Check className="size-4 [--icon-stroke:2]" aria-hidden />
                        ) : (
                          <Lock className="size-3.75" aria-hidden />
                        )}
                        <span className="sr-only">
                          {t(ok ? R.allowed : R.notAllowed)}
                        </span>
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span
                          className={cn(
                            'text-[0.90625rem] leading-tight font-semibold',
                            ok
                              ? ''
                              : 'text-muted-foreground decoration-muted-foreground line-through decoration-[1.5px]',
                          )}
                        >
                          {t(permission.label)}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-muted-foreground mt-0.5 text-[0.78125rem] leading-tight"
                        >
                          {ok
                            ? t(R.allowed)
                            : t(R.notAllowedFor, { roles: t(ROLE_PLURAL[picked]) })}
                        </span>
                      </span>
                      <span className="flex gap-1 max-md:hidden">
                        <span className="sr-only">
                          {t(R.allowedFor, {
                            roles: permission.roles
                              .map((key) => t(ROLE_LABEL[key]))
                              .join(', '),
                          })}
                        </span>
                        {ROLE_ORDER.map((key) => {
                          const has = permission.roles.includes(key);
                          const DotIcon = roleLook(key).icon;
                          return (
                            <span
                              key={key}
                              aria-hidden="true"
                              title={t(has ? R.dotAllowed : R.dotNotAllowed, {
                                role: t(ROLE_LABEL[key]),
                              })}
                              className={cn(
                                'inline-flex size-6.5 items-center justify-center rounded-sm border',
                                has
                                  ? settingsTileTone(roleLook(key).tone)
                                  : 'text-disabled border-dashed opacity-55',
                                key === picked &&
                                  'outline-foreground outline-2 outline-offset-1',
                              )}
                            >
                              <DotIcon className="size-3.5" aria-hidden />
                            </span>
                          );
                        })}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </SettingsPageSection>

        <SettingsPageSection
          title={t(R.whoTitle, { count: who.length })}
          data-testid="roles-who"
          action={
            <Button
              variant="outline"
              className="min-h-10 rounded-md"
              onClick={toMembers}
              data-testid="roles-to-members"
            >
              {t(R.manage)}
              <ArrowRight data-icon="inline-end" className="rtl:-scale-x-100" />
            </Button>
          }
        >
          {who.length === 0 ? (
            <SettingsEmpty>{t(R.whoEmpty)}</SettingsEmpty>
          ) : (
            <ul className="mt-3 flex flex-wrap gap-2">
              {who.map((member, i) => (
                <li
                  key={member.id}
                  data-slot="pill"
                  className="bg-muted inline-flex items-center gap-2 rounded-full py-1 ps-1 pe-3"
                >
                  <span
                    aria-hidden="true"
                    data-slot="pill"
                    className={cn(
                      'inline-flex size-8 items-center justify-center rounded-full text-[0.75rem] font-extrabold',
                      settingsTileTone(i + 1),
                    )}
                  >
                    {initialsOf(member.name, member.email)}
                  </span>
                  <span dir="auto" className="text-[0.875rem] font-semibold">
                    {member.userId === meContext?.user.id
                      ? t(R.you, { name: member.name })
                      : member.name}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <SettingsNote>{t(R.fixedNote)}</SettingsNote>
        </SettingsPageSection>
      </SettingsPageBody>
    </div>
  );
}
