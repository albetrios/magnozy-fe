import { MOTION_MS } from '@/lib/animations/index.ts';
import type { AppIcon } from '@/shared/icons/index.ts';
import {
  Camera,
  Check,
  Clock,
  Heart,
  Inbox,
  LinkIcon,
  Mail,
  Play,
  Radio,
  Tag,
  UserPlus,
  Zap,
} from '@/shared/icons/index.ts';

/** A pastel the brand panel draws with (`auth-layout.css` pins the values). */
export type BrandTone = 'lilac' | 'blush' | 'mint' | 'butter';

/** One carousel scene — copy keys resolve under `AUTH_KEYS.brand.scenes.<id>`. */
export interface BrandScene {
  id: 'reel' | 'story' | 'follower' | 'live';
  icon: AppIcon;
  tone: BrandTone;
  buttonIcon: AppIcon;
  /** The follower scene answers first, then shows what came back (H:6528). */
  replyFirst: boolean;
  /** The "them" bubble is an email address, set in the mono face. */
  monoThem: boolean;
  hasProduct: boolean;
  hasGot: boolean;
}

/** The four scenes, in order (prototype H:6524–6528, sign-in.md "Preview"). */
export const BRAND_SCENES: readonly BrandScene[] = [
  {
    // The prototype's `reelmark`: a bare play triangle (H:5171).
    id: 'reel',
    icon: Play,
    tone: 'lilac',
    buttonIcon: LinkIcon,
    replyFirst: false,
    monoThem: false,
    hasProduct: false,
    hasGot: false,
  },
  {
    id: 'story',
    icon: Camera,
    tone: 'blush',
    buttonIcon: Tag,
    replyFirst: false,
    monoThem: false,
    hasProduct: true,
    hasGot: false,
  },
  {
    id: 'follower',
    icon: UserPlus,
    tone: 'mint',
    buttonIcon: Mail,
    replyFirst: true,
    monoThem: true,
    hasProduct: false,
    hasGot: true,
  },
  {
    id: 'live',
    icon: Radio,
    tone: 'butter',
    buttonIcon: Zap,
    replyFirst: false,
    monoThem: false,
    hasProduct: false,
    hasGot: false,
  },
];

/** The four feature rows under the carousel (H:6540). */
export const BRAND_FEATURES: readonly {
  id: 'fast' | 'collect' | 'inbox' | 'human';
  icon: AppIcon;
  tone: BrandTone;
}[] = [
  { id: 'fast', icon: Clock, tone: 'lilac' },
  { id: 'collect', icon: Mail, tone: 'butter' },
  { id: 'inbox', icon: Inbox, tone: 'mint' },
  { id: 'human', icon: Heart, tone: 'blush' },
];

/** The "got" chip's tick. */
export const BRAND_GOT_ICON: AppIcon = Check;

/** A scene's dwell before the carousel moves on (sign-in.md: 4000ms). */
export const BRAND_SCENE_MS = MOTION_MS.carouselScene;

/** The scene after `index`, looping 1 → 4 → 1. */
export function nextSceneIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return (index + 1) % count;
}

/**
 * Whether a tick may advance the carousel: never while paused, in a hidden tab,
 * below the 900px panel breakpoint, or on a screen that keeps it still (two-factor).
 */
export function canAdvanceScene(state: {
  autoplay: boolean;
  paused: boolean;
  hidden: boolean;
  wide: boolean;
}): boolean {
  return state.autoplay && !state.paused && !state.hidden && state.wide;
}
