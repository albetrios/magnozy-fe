import type { Section, Tone } from '@/shared/api/app/app-schema.ts';

/** Each section's tone — one per section, never shared. */
export const SECTION_TONES: Readonly<Record<Section, Tone>> = {
  automations: 'lavender',
  inbox: 'blush',
  audience: 'mint',
  broadcasts: 'butter',
  dashboard: 'sky',
};

/** The utility classes one tone paints with. */
export interface ToneClasses {
  /** The tone background. */
  bg: string;
  /** Text in the tone's ink. */
  ink: string;
  /** Background and ink together — a tinted surface. */
  surface: string;
  /** Selected: an ink fill with `background` text. */
  fill: string;
  /** The tone's line colour. */
  border: string;
  /** The dot colour (the same in both modes). */
  dot: string;
  /** A status dot's 3px halo. */
  halo: string;
  /**
   * A 1px ring in the tone's edge colour (`--color-tone-<tone>-edge` — its ink
   * mixed into its dot, never the near-black ink): a picked avatar, the current
   * file section, a fresh chip. Callers may widen it (`ring-[1.5px]`).
   * The colour rides `--tw-inset-ring-color`, so one ring rule serves every tone.
   */
  ring: string;
  /**
   * A picked chip or tile: a 1.5px inset edge in the tone's edge colour and a
   * 3px halo of that edge at 24% ({@link PICKED_HALO}) — the badge stays in its
   * own hue instead of an ink ring.
   */
  selected: string;
  /**
   * The hover preview of {@link ToneClasses.selected}: the edge colour always
   * set, a 1px inset edge only on hover, no halo.
   */
  selectedHover: string;
  /** The tab-tint hover: the tone at 45% and an inset 1px ink ring at 16%. */
  hover: string;
  /** A list row while it is the active (keyboard / pointer) row: the tone at 55%. */
  active: string;
  /** A picked list row: the tone at 70%. */
  picked: string;
  /**
   * A row's 3px inline-start status edge in the tone's ink (`border-s-3` on the
   * row): transparent unless a screen gives it a tone ink — a table row's bar and a
   * calendar block's edge.
   */
  edge: string;
  /**
   * The same edge in the tone's dot colour — for the rows that paint their
   * edge with the dot.
   */
  edgeDot: string;
}

/**
 * A picked badge's 3px halo, the same for every tone: its colour is the
 * element's own edge (`--tw-inset-ring-color`, set by the tone's
 * `inset-ring-tone-<tone>-edge`) at 24%. One rule for all eleven tones — the
 * first-paint CSS budget is a ratchet.
 */
export const PICKED_HALO =
  'ring-3 ring-[color-mix(in_oklab,var(--tw-inset-ring-color)_24%,transparent)]';

/**
 * Tone → classes, as full literals so Tailwind can see every one (a class built
 * as `bg-tone-${tone}` is never generated).
 */
export const TONE_CLASSES: Readonly<Record<Tone, ToneClasses>> = {
  butter: {
    bg: 'bg-tone-butter',
    ink: 'text-tone-butter-foreground',
    surface: 'bg-tone-butter text-tone-butter-foreground',
    fill: 'bg-tone-butter-foreground text-background',
    border: 'border-tone-butter-border',
    dot: 'bg-tone-butter-dot',
    halo: 'ring-3 ring-tone-butter-dot/18',
    ring: 'inset-ring-tone-butter-edge ring-1 ring-[color:var(--tw-inset-ring-color)]',
    selected: `inset-ring-[1.5px] inset-ring-tone-butter-edge ${PICKED_HALO}`,
    selectedHover: 'inset-ring-tone-butter-edge hover:inset-ring',
    hover:
      'hover:bg-tone-butter/45 hover:inset-ring hover:inset-ring-tone-butter-foreground/16',
    active: 'data-[selected=true]:bg-tone-butter/55',
    picked: 'bg-tone-butter/70',

    edge: 'border-s-tone-butter-foreground',
    edgeDot: 'border-s-tone-butter-dot',
  },
  lavender: {
    bg: 'bg-tone-lavender',
    ink: 'text-tone-lavender-foreground',
    surface: 'bg-tone-lavender text-tone-lavender-foreground',
    fill: 'bg-tone-lavender-foreground text-background',
    border: 'border-tone-lavender-border',
    dot: 'bg-tone-lavender-dot',
    halo: 'ring-3 ring-tone-lavender-dot/18',
    ring: 'inset-ring-tone-lavender-edge ring-1 ring-[color:var(--tw-inset-ring-color)]',
    selected: `inset-ring-[1.5px] inset-ring-tone-lavender-edge ${PICKED_HALO}`,
    selectedHover: 'inset-ring-tone-lavender-edge hover:inset-ring',
    hover:
      'hover:bg-tone-lavender/45 hover:inset-ring hover:inset-ring-tone-lavender-foreground/16',
    active: 'data-[selected=true]:bg-tone-lavender/55',
    picked: 'bg-tone-lavender/70',

    edge: 'border-s-tone-lavender-foreground',
    edgeDot: 'border-s-tone-lavender-dot',
  },
  sky: {
    bg: 'bg-tone-sky',
    ink: 'text-tone-sky-foreground',
    surface: 'bg-tone-sky text-tone-sky-foreground',
    fill: 'bg-tone-sky-foreground text-background',
    border: 'border-tone-sky-border',
    dot: 'bg-tone-sky-dot',
    halo: 'ring-3 ring-tone-sky-dot/18',
    ring: 'inset-ring-tone-sky-edge ring-1 ring-[color:var(--tw-inset-ring-color)]',
    selected: `inset-ring-[1.5px] inset-ring-tone-sky-edge ${PICKED_HALO}`,
    selectedHover: 'inset-ring-tone-sky-edge hover:inset-ring',
    hover:
      'hover:bg-tone-sky/45 hover:inset-ring hover:inset-ring-tone-sky-foreground/16',
    active: 'data-[selected=true]:bg-tone-sky/55',
    picked: 'bg-tone-sky/70',

    edge: 'border-s-tone-sky-foreground',
    edgeDot: 'border-s-tone-sky-dot',
  },
  sage: {
    bg: 'bg-tone-sage',
    ink: 'text-tone-sage-foreground',
    surface: 'bg-tone-sage text-tone-sage-foreground',
    fill: 'bg-tone-sage-foreground text-background',
    border: 'border-tone-sage-border',
    dot: 'bg-tone-sage-dot',
    halo: 'ring-3 ring-tone-sage-dot/18',
    ring: 'inset-ring-tone-sage-edge ring-1 ring-[color:var(--tw-inset-ring-color)]',
    selected: `inset-ring-[1.5px] inset-ring-tone-sage-edge ${PICKED_HALO}`,
    selectedHover: 'inset-ring-tone-sage-edge hover:inset-ring',
    hover:
      'hover:bg-tone-sage/45 hover:inset-ring hover:inset-ring-tone-sage-foreground/16',
    active: 'data-[selected=true]:bg-tone-sage/55',
    picked: 'bg-tone-sage/70',

    edge: 'border-s-tone-sage-foreground',
    edgeDot: 'border-s-tone-sage-dot',
  },
  blush: {
    bg: 'bg-tone-blush',
    ink: 'text-tone-blush-foreground',
    surface: 'bg-tone-blush text-tone-blush-foreground',
    fill: 'bg-tone-blush-foreground text-background',
    border: 'border-tone-blush-border',
    dot: 'bg-tone-blush-dot',
    halo: 'ring-3 ring-tone-blush-dot/18',
    ring: 'inset-ring-tone-blush-edge ring-1 ring-[color:var(--tw-inset-ring-color)]',
    selected: `inset-ring-[1.5px] inset-ring-tone-blush-edge ${PICKED_HALO}`,
    selectedHover: 'inset-ring-tone-blush-edge hover:inset-ring',
    hover:
      'hover:bg-tone-blush/45 hover:inset-ring hover:inset-ring-tone-blush-foreground/16',
    active: 'data-[selected=true]:bg-tone-blush/55',
    picked: 'bg-tone-blush/70',

    edge: 'border-s-tone-blush-foreground',
    edgeDot: 'border-s-tone-blush-dot',
  },
  mint: {
    bg: 'bg-tone-mint',
    ink: 'text-tone-mint-foreground',
    surface: 'bg-tone-mint text-tone-mint-foreground',
    fill: 'bg-tone-mint-foreground text-background',
    border: 'border-tone-mint-border',
    dot: 'bg-tone-mint-dot',
    halo: 'ring-3 ring-tone-mint-dot/18',
    ring: 'inset-ring-tone-mint-edge ring-1 ring-[color:var(--tw-inset-ring-color)]',
    selected: `inset-ring-[1.5px] inset-ring-tone-mint-edge ${PICKED_HALO}`,
    selectedHover: 'inset-ring-tone-mint-edge hover:inset-ring',
    hover:
      'hover:bg-tone-mint/45 hover:inset-ring hover:inset-ring-tone-mint-foreground/16',
    active: 'data-[selected=true]:bg-tone-mint/55',
    picked: 'bg-tone-mint/70',

    edge: 'border-s-tone-mint-foreground',
    edgeDot: 'border-s-tone-mint-dot',
  },
  peach: {
    bg: 'bg-tone-peach',
    ink: 'text-tone-peach-foreground',
    surface: 'bg-tone-peach text-tone-peach-foreground',
    fill: 'bg-tone-peach-foreground text-background',
    border: 'border-tone-peach-border',
    dot: 'bg-tone-peach-dot',
    halo: 'ring-3 ring-tone-peach-dot/18',
    ring: 'inset-ring-tone-peach-edge ring-1 ring-[color:var(--tw-inset-ring-color)]',
    selected: `inset-ring-[1.5px] inset-ring-tone-peach-edge ${PICKED_HALO}`,
    selectedHover: 'inset-ring-tone-peach-edge hover:inset-ring',
    hover:
      'hover:bg-tone-peach/45 hover:inset-ring hover:inset-ring-tone-peach-foreground/16',
    active: 'data-[selected=true]:bg-tone-peach/55',
    picked: 'bg-tone-peach/70',

    edge: 'border-s-tone-peach-foreground',
    edgeDot: 'border-s-tone-peach-dot',
  },
  plum: {
    bg: 'bg-tone-plum',
    ink: 'text-tone-plum-foreground',
    surface: 'bg-tone-plum text-tone-plum-foreground',
    fill: 'bg-tone-plum-foreground text-background',
    border: 'border-tone-plum-border',
    dot: 'bg-tone-plum-dot',
    halo: 'ring-3 ring-tone-plum-dot/18',
    ring: 'inset-ring-tone-plum-edge ring-1 ring-[color:var(--tw-inset-ring-color)]',
    selected: `inset-ring-[1.5px] inset-ring-tone-plum-edge ${PICKED_HALO}`,
    selectedHover: 'inset-ring-tone-plum-edge hover:inset-ring',
    hover:
      'hover:bg-tone-plum/45 hover:inset-ring hover:inset-ring-tone-plum-foreground/16',
    active: 'data-[selected=true]:bg-tone-plum/55',
    picked: 'bg-tone-plum/70',

    edge: 'border-s-tone-plum-foreground',
    edgeDot: 'border-s-tone-plum-dot',
  },
  lime: {
    bg: 'bg-tone-lime',
    ink: 'text-tone-lime-foreground',
    surface: 'bg-tone-lime text-tone-lime-foreground',
    fill: 'bg-tone-lime-foreground text-background',
    border: 'border-tone-lime-border',
    dot: 'bg-tone-lime-dot',
    halo: 'ring-3 ring-tone-lime-dot/18',
    ring: 'inset-ring-tone-lime-edge ring-1 ring-[color:var(--tw-inset-ring-color)]',
    selected: `inset-ring-[1.5px] inset-ring-tone-lime-edge ${PICKED_HALO}`,
    selectedHover: 'inset-ring-tone-lime-edge hover:inset-ring',
    hover:
      'hover:bg-tone-lime/45 hover:inset-ring hover:inset-ring-tone-lime-foreground/16',
    active: 'data-[selected=true]:bg-tone-lime/55',
    picked: 'bg-tone-lime/70',

    edge: 'border-s-tone-lime-foreground',
    edgeDot: 'border-s-tone-lime-dot',
  },
  slate: {
    bg: 'bg-tone-slate',
    ink: 'text-tone-slate-foreground',
    surface: 'bg-tone-slate text-tone-slate-foreground',
    fill: 'bg-tone-slate-foreground text-background',
    border: 'border-tone-slate-border',
    dot: 'bg-tone-slate-dot',
    halo: 'ring-3 ring-tone-slate-dot/18',
    ring: 'inset-ring-tone-slate-edge ring-1 ring-[color:var(--tw-inset-ring-color)]',
    selected: `inset-ring-[1.5px] inset-ring-tone-slate-edge ${PICKED_HALO}`,
    selectedHover: 'inset-ring-tone-slate-edge hover:inset-ring',
    hover:
      'hover:bg-tone-slate/45 hover:inset-ring hover:inset-ring-tone-slate-foreground/16',
    active: 'data-[selected=true]:bg-tone-slate/55',
    picked: 'bg-tone-slate/70',

    edge: 'border-s-tone-slate-foreground',
    edgeDot: 'border-s-tone-slate-dot',
  },
  stone: {
    bg: 'bg-tone-stone',
    ink: 'text-tone-stone-foreground',
    surface: 'bg-tone-stone text-tone-stone-foreground',
    fill: 'bg-tone-stone-foreground text-background',
    border: 'border-tone-stone-border',
    dot: 'bg-tone-stone-dot',
    halo: 'ring-3 ring-tone-stone-dot/18',
    ring: 'inset-ring-tone-stone-edge ring-1 ring-[color:var(--tw-inset-ring-color)]',
    selected: `inset-ring-[1.5px] inset-ring-tone-stone-edge ${PICKED_HALO}`,
    selectedHover: 'inset-ring-tone-stone-edge hover:inset-ring',
    hover:
      'hover:bg-tone-stone/45 hover:inset-ring hover:inset-ring-tone-stone-foreground/16',
    active: 'data-[selected=true]:bg-tone-stone/55',
    picked: 'bg-tone-stone/70',

    edge: 'border-s-tone-stone-foreground',
    edgeDot: 'border-s-tone-stone-dot',
  },
};
