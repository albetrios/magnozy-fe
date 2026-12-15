import type { AppIcon } from '@/shared/icons/index.ts';
import { Crown, Eye, ShieldCheck, Tag } from '@/shared/icons/index.ts';

/** The four fixed roles (D17), by the system role name magnozy-be gives them. */
export type RoleKey = 'owner' | 'admin' | 'editor' | 'viewer';

/** A role's chip: its icon and pastel index (H:7530 ROLE_I / ROLE_IC). */
export interface RoleLook {
  key: RoleKey | null;
  icon: AppIcon;
  tone: number;
}

const LOOKS: Readonly<Record<RoleKey, RoleLook>> = {
  owner: { key: 'owner', icon: Crown, tone: 3 },
  admin: { key: 'admin', icon: ShieldCheck, tone: 0 },
  editor: { key: 'editor', icon: Tag, tone: 2 },
  viewer: { key: 'viewer', icon: Eye, tone: 4 },
};

/** The chip of a role name (case-insensitive); an unknown role gets a neutral tag. */
export function roleLook(name: string | null | undefined): RoleLook {
  const key = (name ?? '').trim().toLowerCase();
  return key in LOOKS ? LOOKS[key as RoleKey] : { key: null, icon: Tag, tone: 4 };
}
