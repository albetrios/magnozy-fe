import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/components/ui/button.tsx';
import { Plus } from '@/shared/icons/index.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import type { ContactProperty } from '../../../shared/audience-contracts.ts';
import { CONTACT_TEST_IDS } from '../../contact-id.constants.ts';
import { ContactSection } from '../ContactSection/index.ts';
import { PropertyField, type PropertyValue } from './PropertyField.tsx';

/**
 * Custom properties (contact-detail.md › Custom properties): one row per
 * property of the account — its name and its field — and, for writers,
 * "+ New property" at the heading's end. "No custom properties
 * yet." when the account has none.
 */
export function ContactProperties({
  properties,
  values,
  canWrite,
  onSave,
  onCreate,
}: {
  properties: readonly ContactProperty[];
  values: Readonly<Record<string, string | number | boolean>>;
  canWrite: boolean;
  onSave: (key: string, value: PropertyValue) => void;
  /** "+ New property" (writers): opens Create custom property. */
  onCreate?: () => void;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  return (
    <ContactSection
      title={t(AUDIENCE_KEYS.contact.properties.title)}
      action={
        canWrite && onCreate ? (
          <Button
            type="button"
            variant="link"
            size="sm"
            data-testid={CONTACT_TEST_IDS.newProperty}
            onClick={onCreate}
            className="text-link hover:text-link h-auto gap-1 p-0 font-bold"
          >
            <Plus aria-hidden className="size-3.5" />
            {t(AUDIENCE_KEYS.contact.properties.newProperty)}
          </Button>
        ) : null
      }
    >
      {properties.length === 0 ? (
        <p className="text-muted-foreground text-body">
          {t(AUDIENCE_KEYS.contact.properties.empty)}
        </p>
      ) : (
        <ul className="flex flex-col">
          {properties.map((property) => (
            <li
              key={property.id}
              className="border-border flex flex-wrap items-center justify-between gap-2 border-t py-2 first:border-t-0"
            >
              <span className="text-body font-semibold">{property.label}</span>
              <PropertyField
                property={property}
                value={values[property.key]}
                canWrite={canWrite}
                onSave={(value) => onSave(property.key, value)}
              />
            </li>
          ))}
        </ul>
      )}
    </ContactSection>
  );
}
