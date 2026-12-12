/** The draft id the builder reads as "not saved yet" (`ORG/automations/new/edit?start=`). */
export const NEW_AUTOMATION_ID = 'new';

/** The family's addresses under `/organization/<slug>` (routes are typed by the lead's tree). */
export const automationHrefs = {
  list: (base: string) => `${base}/automations`,
  create: (base: string) => `${base}/automations/create`,
  edit: (base: string, automationId: string, options: { copy?: boolean } = {}) =>
    `${base}/automations/${automationId}/edit${options.copy ? '?copy=1' : ''}`,
  /** A fresh draft from a picker row — nothing is saved until the first Save (L26). */
  draft: (base: string, startId: string) =>
    `${base}/automations/${NEW_AUTOMATION_ID}/edit?start=${encodeURIComponent(startId)}`,
  connect: (base: string) => `${base}/connect`,
};
