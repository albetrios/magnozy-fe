import { onceAsync } from '@/lib/lazy-module.ts';

/** The legal dialog's chunk, shared by the links' warm-up and the open dialog. */
export const loadAuthLegalDialog = onceAsync(() =>
  import('./AuthLegalDialog.tsx').then((m) => ({ default: m.AuthLegalDialog })),
);
