import { cn } from '@/lib/utils.ts';

import type { IconProps } from './icon-types.ts';

/**
 * Facebook mark — the connect flow (an Instagram professional account links a Page).
 * The Simple Icons glyph (CC0) the design prototype draws (`FW_BRAND.facebook`,
 * H:5075; KICKOFF §3.4), filled with `currentColor` so a call site colours it
 * with a token (`text-mark-facebook` for the brand colour, or any text token).
 * lucide-react ships no brand icons, so it is vendored like `instagram-mark.tsx`.
 */
export function FacebookMark({ className, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={cn('shrink-0', className)}
      {...props}
    >
      <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
    </svg>
  );
}
