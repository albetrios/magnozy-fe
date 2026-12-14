import { PRODUCT_NAME } from '@/lib/product-identity.ts';
import { cn } from '@/lib/utils.ts';
import { Zap } from '@/shared/icons/index.ts';

/**
 * The signed-out logo (sign-in.md "Form column top bar", H:3160): the 34px
 * lilac → blush tile tipped −5° with the zap in ink, and the lowercase
 * wordmark in the display face (800, 21px, −0.03em). One drawing for the
 * public frame, the status canvas and the auth shell's panel and column, so
 * the mark does not change between sign-in and the pages around it. Named
 * once (`role="img"`); the wordmark takes the surrounding text colour, so the
 * dark brand panel draws it white. Tailwind only — no stylesheet, so the
 * entry-resident status canvas carries no extra CSS.
 */
export function PublicLogo({
  className,
  testId = 'brand-logo',
}: {
  className?: string;
  testId?: string;
}) {
  return (
    <span // NOSONAR(S6819): the drawn zap tile and the typeset wordmark, named once — an <img> cannot hold them (same as ProductMark)
      role="img"
      aria-label={PRODUCT_NAME}
      data-testid={testId}
      className={cn('flex min-w-0 items-center gap-2.5', className)}
    >
      <span
        aria-hidden="true"
        className="from-tone-lavender to-tone-blush dark:from-tone-lavender-foreground dark:to-tone-blush-foreground text-night flex size-8.5 flex-none -rotate-5 items-center justify-center rounded-xl bg-linear-135"
      >
        <Zap className="size-4.5" />
      </span>
      <span
        aria-hidden="true"
        dir="ltr"
        className="font-heading text-[21px] leading-none font-extrabold tracking-[-0.03em]"
        data-testid="public-logo-wordmark"
      >
        {PRODUCT_NAME.toLowerCase()}
      </span>
    </span>
  );
}
