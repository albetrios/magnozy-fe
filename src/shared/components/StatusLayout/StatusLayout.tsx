import { Slot } from 'radix-ui';
import { type ComponentProps, type ReactNode, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { cn } from '@/lib/utils.ts';
import { PublicLogo } from '@/shared/components/PublicFrame/PublicLogo.tsx';
import { ArrowRight } from '@/shared/icons/index.ts';

import { STATUS_MOODS, type StatusMoodName } from './status-moods.ts';

/**
 * The full-bleed status canvas (launch D4, KICKOFF §6 "status family"; prototype
 * `[data-fw-public]`, H:2973–2978): fixed over the whole viewport — no top bar,
 * no dock, even under the organization shell — the page colour with the mint and
 * blush glows, the logo and the screen's controls on top, the mood centred.
 *
 * Plain markup on purpose: the global and route error boundaries are entry-chunk
 * modules, so this carries nothing heavier than the logo and four icons.
 *
 * Portaled to `<body>`: under the organization shell the page sits in the route's
 * rise (`PageTransition`, a transform), and a transformed ancestor becomes the
 * containing block of a `fixed` box — the canvas shrank to the empty page frame and
 * the paused and forbidden pages rendered blank under the top bar. It sits at `z-shell`,
 * over the shell's top bar and dock (it comes after them in `<body>`) but under the
 * consent banner (`z-page`) and dialogs (`z-overlay`), so the cookie choice stays reachable on it.
 */
export function StatusLayout({
  children,
  controls,
  testId,
}: {
  children: ReactNode;
  /** The header's end — the theme toggle where the page can afford its chunk. */
  controls?: ReactNode;
  testId?: string;
}) {
  return createPortal(
    <div
      data-testid={testId}
      data-slot="status-layout"
      className="bg-app-glows text-foreground z-shell fixed inset-0 flex flex-col overflow-x-hidden overflow-y-auto"
    >
      <header className="flex flex-none items-center justify-between gap-3 px-6 pt-5">
        <PublicLogo />
        {controls ? <div className="flex items-center gap-2">{controls}</div> : null}
      </header>
      <main
        id="status-main-content"
        className="flex flex-1 items-center justify-center px-5 pt-7 pb-14"
      >
        {children}
      </main>
    </div>,
    document.body,
  );
}

/**
 * A status action. `primary` is the 52px ink-on-primary button with the trailing
 * arrow; `secondary` the 44px outlined one (H:2989–2990). `asChild` renders a
 * link in the button's look.
 */
export function StatusAction({
  variant = 'primary',
  asChild = false,
  trailingIcon = true,
  className,
  children,
  ...props
}: ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary';
  asChild?: boolean;
  /** The primary's trailing arrow — off when the label leads with its own icon. */
  trailingIcon?: boolean;
}) {
  const Comp = asChild ? Slot.Root : 'button';
  return (
    <Comp
      type={asChild ? undefined : 'button'}
      data-slot="status-action"
      data-variant={variant}
      className={cn(
        'inline-flex items-center justify-center font-bold transition-[filter,background-color] duration-150 disabled:opacity-60',
        variant === 'primary'
          ? 'bg-primary text-primary-foreground min-h-13 gap-2.25 rounded-lg px-5 text-[15px] hover:brightness-115'
          : 'border-border text-foreground hover:bg-muted min-h-11 gap-2 rounded-md border-[1.5px] bg-transparent px-4 text-sm',
        className,
      )}
      {...props}
    >
      <Slot.Slottable>{children}</Slot.Slottable>
      {variant === 'primary' && trailingIcon ? (
        <ArrowRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
      ) : null}
    </Comp>
  );
}

/**
 * One status mood (page-not-found.md, no-access.md, something-went-wrong.md,
 * workspace-paused.md): the outlined ghost code behind, the "You asked" bubble in
 * the mood's pastel, magnozy's ink reply card — icon tile, eyebrow, the page's one
 * `h1` (focused on arrival, X13), the line — then the actions, right-aligned and
 * wrapping. Rises in over 350ms.
 */
export function StatusMood({
  mood,
  actions,
  testId,
  copy,
  headingLevel = 1,
  className,
}: {
  mood: StatusMoodName;
  actions?: ReactNode;
  testId?: string;
  /**
   * Words for one case of the mood, already translated, in place of its own — for a screen
   * whose copy loads with its lazy chunk instead of the first-paint `errors` namespace.
   */
  copy?: { ask: string; title: string; body: string };
  /** 1 on a full page; 2 inside a shell (a route's own error). */
  headingLevel?: 1 | 2;
  className?: string;
}) {
  const { t } = useTranslation(ERRORS_NS);
  const spec = STATUS_MOODS[mood];
  const Icon = spec.icon;
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (headingLevel === 1) headingRef.current?.focus({ preventScroll: true });
  }, [headingLevel]);

  return (
    <div
      data-testid={testId}
      data-mood={mood}
      className={cn('animate-rise relative w-full max-w-[540px]', className)}
    >
      <div
        aria-hidden="true"
        className="font-heading pointer-events-none absolute -end-2 -top-24 z-0 text-[clamp(120px,26vw,230px)] leading-[0.8] font-extrabold tracking-[-0.04em] text-transparent select-none [-webkit-text-stroke:2px_var(--color-border)]"
      >
        {t(spec.keys.ghost)}
      </div>
      <div className="relative z-1 flex flex-col gap-3">
        <div
          className={cn(
            'max-w-[80%] self-start rounded-xl rounded-es-xs px-4 py-3',
            spec.tone,
          )}
        >
          <div className="mb-1 font-mono text-[10px] font-medium tracking-[0.08em] uppercase">
            {t(ERRORS_KEYS.status.askEyebrow)}
          </div>
          <div className="font-heading text-[19px] leading-[1.2] font-semibold">
            {copy?.ask ?? t(spec.keys.ask)}
          </div>
        </div>
        <div className="bg-foreground text-background max-w-[92%] self-end rounded-2xl rounded-ee-sm p-5 shadow-(--elevation-dock)">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className={cn(
                'inline-flex size-8 items-center justify-center rounded-sm [&_svg]:size-4.25',
                spec.tone,
              )}
            >
              <Icon />
            </span>
            <span className="font-mono text-[10px] font-medium tracking-[0.08em] uppercase opacity-70">
              {t(ERRORS_KEYS.status.replyEyebrow)}
            </span>
          </div>
          <Heading
            ref={headingRef}
            tabIndex={-1}
            className="font-heading mt-3.5 text-[clamp(26px,4.4vw,34px)] leading-[1.06] font-extrabold tracking-[-0.04em] outline-none"
          >
            {copy?.title ?? t(spec.keys.title)}
          </Heading>
          <p className="mt-2.5 text-[15px] leading-normal opacity-82">
            {copy?.body ?? t(spec.keys.body)}
          </p>
        </div>
        {actions ? (
          <div className="mt-2 flex flex-wrap items-center justify-end gap-2.5">
            {actions}
          </div>
        ) : null}
      </div>
    </div>
  );
}
