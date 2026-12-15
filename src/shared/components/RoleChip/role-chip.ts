import type { AppIcon } from '@/shared/icons/index.ts';
import { Crown, Shield, Tag, Target } from '@/shared/icons/index.ts';

interface RoleChipSpec {
  icon: AppIcon;
  /** Literal classes so Tailwind sees them. */
  tone: string;
}

const NEUTRAL: RoleChipSpec = { icon: Tag, tone: 'bg-muted text-muted-foreground' };

/**
 * The role chip's colour and icon (D43): Owner lilac + crown, Admin sky +
 * shield, Editor butter + tag (the md), Viewer mint + target; a custom role is
 * neutral. Matched on the role's name — magnozy-be sends `role_name` only.
 */
const ROLE_CHIPS: Readonly<Record<string, RoleChipSpec>> = {
  owner: { icon: Crown, tone: 'bg-tone-lavender text-tone-lavender-foreground' },
  admin: { icon: Shield, tone: 'bg-tone-sky text-tone-sky-foreground' },
  editor: { icon: Tag, tone: 'bg-tone-butter text-tone-butter-foreground' },
  viewer: { icon: Target, tone: 'bg-tone-mint text-tone-mint-foreground' },
};

/**
 * Pure: the role chip's icon and tone for a role name (case-insensitive); a custom role
 * gets the neutral chip.
 */
export function roleChipOf(roleName: string): RoleChipSpec {
  return ROLE_CHIPS[roleName.trim().toLowerCase()] ?? NEUTRAL;
}
