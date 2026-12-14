import { REGEXP_ONLY_DIGITS, REGEXP_ONLY_DIGITS_AND_CHARS } from 'input-otp';

import { cn } from '@/lib/utils.ts';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/shared/components/ui/input-otp.tsx';

/**
 * Props for the six-digit TOTP code input: value, change and complete handlers, and its
 * disabled, invalid and labelling options.
 */
export interface TotpCodeInputProps {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  className?: string;
  testId?: string;
  'aria-label'?: string;
  /** When true, plays a brief shake animation (e.g. after a wrong code). */
  shake?: boolean;
  /** `numeric` for TOTP/MFA; `alphanumeric` for passwordless email sign-in codes. */
  charset?: 'numeric' | 'alphanumeric';
  /**
   * `grouped` — the compact 3 + 3 row (settings, step-up). `boxes` — the sign-in
   * screens' six separate 60px boxes, full width, gap 8 (sign-in.md, two-factor.md).
   */
  layout?: 'grouped' | 'boxes';
}

/**
 * One sign-in box: 60px tall, 1.5px edge, the display face at 26px. Filled boxes
 * take the lilac fill (`accent`, prototype --pri-soft) and the deep lilac edge
 * (`ring`, --pri-deep); the focused box the deep edge and the prototype's 2px
 * `pri-deep` outline 2px off it (D174, H:259 — no halo); an invalid row the
 * danger edge, filled or not.
 */
const BOX_SLOT_CLASS =
  'border-border bg-card font-heading h-15 min-w-0 flex-1 rounded-lg border-[1.5px] text-[26px] font-extrabold shadow-none transition-[border-color,background-color] duration-150 first:rounded-lg first:border-[1.5px] last:rounded-lg data-[active=true]:border-ring data-[active=true]:bg-card data-[active=true]:ring-0 data-[active=true]:outline-2 data-[active=true]:outline-offset-2 data-[active=true]:outline-solid data-[active=true]:outline-ring data-[filled=true]:border-ring data-[filled=true]:bg-accent aria-invalid:border-destructive data-[active=true]:aria-invalid:border-destructive data-[filled=true]:aria-invalid:border-destructive';

/**
 * Six-character OTP entry — shadcn Input OTP with 3+3 grouping, paste support,
 * and optional auto-submit via {@link onComplete}.
 */
export function TotpCodeInput({
  value,
  onChange,
  onComplete,
  disabled,
  invalid,
  id,
  className,
  testId = 'totp-code',
  'aria-label': ariaLabel,
  shake,
  charset = 'numeric',
  layout = 'grouped',
}: TotpCodeInputProps) {
  const pattern =
    charset === 'alphanumeric' ? REGEXP_ONLY_DIGITS_AND_CHARS : REGEXP_ONLY_DIGITS;
  const inputMode = charset === 'alphanumeric' ? 'text' : 'numeric';

  return (
    <InputOTP
      id={id}
      maxLength={6}
      value={value}
      onChange={onChange}
      onComplete={onComplete}
      disabled={disabled}
      inputMode={inputMode}
      autoComplete="one-time-code"
      pattern={pattern}
      aria-label={ariaLabel}
      data-testid={testId}
      containerClassName={cn(
        'justify-center',
        // While a code verifies the boxes keep their filled look (sign-in.md
        // "Verifying…"): the primitive's half-opacity disabled row read as dead.
        layout === 'boxes' && 'w-full has-disabled:opacity-100',
        shake && 'animate-otp-shake',
        className,
      )}
    >
      {layout === 'boxes' ? (
        <InputOTPGroup className="w-full gap-2">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <InputOTPSlot
              key={index}
              index={index}
              aria-invalid={invalid}
              data-filled={value.length > index}
              className={BOX_SLOT_CLASS}
            />
          ))}
        </InputOTPGroup>
      ) : (
        <GroupedSlots invalid={invalid} />
      )}
    </InputOTP>
  );
}

/** The compact row: two groups of three around a separator. */
function GroupedSlots({ invalid }: { invalid: boolean | undefined }) {
  return (
    <>
      <InputOTPGroup>
        <InputOTPSlot index={0} aria-invalid={invalid} />
        <InputOTPSlot index={1} aria-invalid={invalid} />
        <InputOTPSlot index={2} aria-invalid={invalid} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={3} aria-invalid={invalid} />
        <InputOTPSlot index={4} aria-invalid={invalid} />
        <InputOTPSlot index={5} aria-invalid={invalid} />
      </InputOTPGroup>
    </>
  );
}
