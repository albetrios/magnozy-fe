import { type ComponentProps, type ReactNode, useId } from 'react';

import { cn } from '@/lib/utils.ts';
import type { AppIcon } from '@/shared/icons/index.ts';

import { settingsTileTone } from './settings-tile-tones.ts';

/**
 * The page body under a settings header: the drop's section stack (H:7524, density
 * layer H:494 — a 10px gap, 14px under the header).
 */
export function SettingsPageBody({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('mt-3.5 flex flex-col gap-2.5', className)} {...props} />;
}

/** Props of {@link SettingsPageSection}. */
export interface SettingsPageSectionProps extends Omit<
  ComponentProps<'section'>,
  'title'
> {
  title?: ReactNode;
  description?: ReactNode;
  /** The head's inline-end action (H:7522 `action`). */
  action?: ReactNode;
  /** The destructive edge and title (Danger zone, H:7524 `danger`). */
  danger?: boolean;
}

/**
 * One settings section as the drop draws it (H:7524, H:491–493, ≤767 H:1559): a card
 * with a hairline, 20px corners and 16px 20px padding (16px on a phone), a 16px
 * Bricolage title and a 13.5px muted line under it; an action at the head's end
 * (full width under the text on a phone, H:1563).
 */
export function SettingsPageSection({
  title,
  description,
  action,
  danger = false,
  className,
  children,
  ...props
}: SettingsPageSectionProps) {
  const titleId = useId();
  const hasHead = title !== undefined || action !== undefined;
  return (
    <section
      aria-labelledby={title === undefined ? undefined : titleId}
      className={cn(
        'bg-card text-card-foreground rounded-xl border px-5 py-4 max-md:p-4',
        danger && 'border-destructive-border',
        className,
      )}
      {...props}
    >
      {hasHead ? (
        <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
          <div className="min-w-0 flex-1 basis-60">
            {title === undefined ? null : (
              <h2
                id={titleId}
                className={cn(
                  'font-heading text-base leading-tight font-extrabold tracking-[-0.02em]',
                  danger && 'text-destructive',
                )}
              >
                {title}
              </h2>
            )}
            {description ? (
              <p className="text-muted-foreground mt-0.75 text-[0.84375rem] leading-normal text-pretty">
                {description}
              </p>
            ) : null}
          </div>
          {action ? (
            <div className="flex shrink-0 items-center gap-2 max-md:basis-full max-md:[&>*]:flex-1">
              {action}
            </div>
          ) : null}
        </div>
      ) : null}
      {children ? <div className={cn(hasHead && 'mt-2')}>{children}</div> : null}
    </section>
  );
}

/**
 * A row's leading tile (H:7520 `tile`, density H:500; ≤767 40px H:1566): 36px, 12px
 * corners, a pastel, tilted −5° / +4° by its index; an icon or initials inside.
 */
export function SettingsTile({
  index,
  icon: Icon,
  initials,
  round = false,
  className,
}: {
  index: number;
  icon?: AppIcon;
  initials?: string;
  round?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      data-slot={round ? 'pill' : undefined}
      className={cn(
        'font-heading inline-flex size-9 shrink-0 items-center justify-center text-[0.8125rem] font-extrabold max-md:size-10',
        round ? 'rounded-full' : 'rounded-md',
        index % 2 ? 'rotate-4' : '-rotate-5',
        settingsTileTone(index),
        className,
      )}
    >
      {Icon ? <Icon className="size-4.5" /> : initials}
    </span>
  );
}

/** Props of {@link SettingsRow}. */
export interface SettingsRowProps extends Omit<ComponentProps<'li'>, 'title'> {
  tile?: ReactNode;
  title: ReactNode;
  /** The muted line under the title. */
  sub?: ReactNode;
  /** Chips beside the title (role, "This device", status). */
  tags?: ReactNode;
  /** The row's actions at its end (wrap under the text on a phone, H:1568). */
  actions?: ReactNode;
  /** Keep the actions in the trailing column on a phone too (a switch, a "⋯" menu). */
  inlineActions?: boolean;
}

/**
 * One row of a settings list (H:7521 `row`, density H:497): 8px top and bottom, a
 * `muted` hairline between rows, the tile, title + sub, and the actions at the end —
 * on a phone the actions drop under the text, indented past the tile (H:1568, 1574).
 */
export function SettingsRow({
  tile,
  title,
  sub,
  tags,
  actions,
  inlineActions = false,
  className,
  ...props
}: SettingsRowProps) {
  return (
    <li
      className={cn(
        'border-muted flex flex-wrap items-center gap-x-3.5 gap-y-2.5 py-2 not-first:border-t',
        className,
      )}
      {...props}
    >
      {tile}
      <div className={cn('min-w-0 flex-1', inlineActions ? 'basis-0' : 'basis-40')}>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[0.9375rem] font-semibold break-words">{title}</span>
          {tags}
        </div>
        {sub ? (
          <div className="text-muted-foreground mt-0.5 text-[0.8125rem] leading-snug break-words">
            {sub}
          </div>
        ) : null}
      </div>
      {actions ? (
        <div
          className={cn(
            'flex shrink-0 flex-wrap items-center gap-2',
            !inlineActions && 'max-md:order-5 max-md:basis-full max-md:ps-13',
          )}
        >
          {actions}
        </div>
      ) : null}
    </li>
  );
}

/** The list a section's rows sit in. */
export function SettingsRows({ className, ...props }: ComponentProps<'ul'>) {
  return <ul className={cn('flex flex-col', className)} {...props} />;
}

/** A small pill tag (H:7518 `tag` / `plain`): 20px, 11.5px/700, a tone or muted. */
export function SettingsTag({
  tone,
  icon: Icon,
  dot = false,
  children,
}: {
  /** A tone class pair from {@link SETTINGS_TILE_TONES}; muted when absent. */
  tone?: string;
  icon?: AppIcon;
  /**
   * A status dot before the label: a connection chip (H:7802), drawn as the design's status
   * chip (`fwStatusChip`: 24px, 12px/700, a hairline border) rather than a small tag.
   */
  dot?: boolean;
  children: ReactNode;
}) {
  return (
    <span
      data-slot="pill"
      className={cn(
        'inline-flex items-center rounded-full font-bold whitespace-nowrap',
        dot
          ? 'border-foreground/16 h-6 gap-1.5 border px-2.5 text-xs'
          : 'h-5 gap-1 px-2 text-[0.71875rem]',
        tone ?? 'bg-muted text-muted-foreground',
      )}
    >
      {Icon ? <Icon className="size-2.75" aria-hidden /> : null}
      {dot ? (
        <span aria-hidden="true" className="size-2 rounded-full bg-current" />
      ) : null}
      {children}
    </span>
  );
}

/** The 13px muted note at the end of a section (H:7524 `note`). */
export function SettingsNote({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      className={cn(
        'text-muted-foreground mt-2 text-[0.8125rem] leading-normal',
        className,
      )}
      {...props}
    />
  );
}

/** An empty list's dashed box (H:7524 `empty`). */
export function SettingsEmpty({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      className={cn(
        'text-muted-foreground border-border rounded-lg border border-dashed px-4 py-3.5 text-start text-sm',
        className,
      )}
      {...props}
    />
  );
}
