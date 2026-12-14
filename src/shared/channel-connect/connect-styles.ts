/**
 * The connect flow's two button looks (connect-instagram.md › Interactive states): the butter
 * CTA with the hard border and shadow (Continue to Meta, Add, Try again, Build), and the quiet
 * card button (Done, Back to accounts, Connect another account).
 */
export const CONNECT_CTA_CLASS =
  'bg-tone-butter text-tone-butter-foreground border-hard inline-flex min-h-11.5 items-center justify-center gap-2 rounded-md border-[1.5px] px-4 text-[0.90625rem] font-bold shadow-(--elevation-hard) hover:brightness-104 focus-visible:outline-link focus-visible:outline-2 focus-visible:outline-offset-3 aria-disabled:cursor-not-allowed aria-disabled:opacity-45 aria-disabled:shadow-none disabled:cursor-wait';

/** The quiet secondary button of the connect flow. */
export const CONNECT_SECONDARY_CLASS =
  'bg-card hover:bg-muted inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-4 text-sm font-bold focus-visible:outline-link focus-visible:outline-2 focus-visible:outline-offset-3';

/** An underlined text link of the connect flow (different login, Share more, Back). */
export const CONNECT_LINK_CLASS =
  'text-foreground min-h-7 text-[0.8125rem] font-semibold underline underline-offset-3 hover:text-primary disabled:opacity-50';

/**
 * The stage's primary action carries `data-connect-primary`: the sheet opens with focus on it
 * (Continue to Meta, Try again, Start with…), as the prototype does, not on the close ×.
 */
export const CONNECT_PRIMARY_SELECTOR = '[data-connect-primary]';
