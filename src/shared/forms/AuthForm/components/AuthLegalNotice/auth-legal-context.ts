import { createContext } from 'react';

/** The two documents the sign-in line links to. */
export type LegalDoc = 'terms' | 'privacy';

/** Which document is open, and how its dialog closes: `LazyOverlay` mounts it without props. */
export const AuthLegalContext = createContext<{
  doc: LegalDoc | null;
  onClose: () => void;
}>({ doc: null, onClose: () => undefined });
