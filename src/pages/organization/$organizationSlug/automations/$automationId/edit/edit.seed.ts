import type { TFunction } from 'i18next';

import { BUILDER_KEYS as KEYS } from './edit.constants.ts';
import type { SeedCopy } from './edit.mapping.ts';

const stringList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];

/** The copy a fresh draft is prefilled with, in the reader's language. */
export function seedCopyOf(t: TFunction): SeedCopy {
  return {
    helloText: t(KEYS.seed.helloText),
    helloButton: t(KEYS.seed.helloButton),
    followText: t(KEYS.seed.followText),
    followVisit: t(KEYS.seed.followVisit),
    followConfirm: t(KEYS.seed.followConfirm),
    emailWording: t(KEYS.seed.emailWording),
    phoneWording: t(KEYS.seed.phoneWording),
    message: t(KEYS.seed.message),
    publicReplies: stringList(t(KEYS.seed.publicReplies, { returnObjects: true })),
    starterQuestions: stringList(t(KEYS.seed.starterQuestions, { returnObjects: true })),
  };
}
