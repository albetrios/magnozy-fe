import { useTranslation } from 'react-i18next';

import { Play } from '@/shared/icons/index.ts';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import type { BuilderStep } from '../../edit.rail.ts';
import { SectionShell } from '../SectionShell/index.ts';

export interface BuilderSectionsProps {
  steps: readonly BuilderStep[];
  onHover?: (step: BuilderStep | 'trigger') => void;
}

/** The timeline: the trigger card, then one section per rail step (D38). */
export function BuilderSections({ steps, onHover }: BuilderSectionsProps) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <div>
      <SectionShell
        step="trigger"
        icon={<Play />}
        title={t(KEYS.trigger.title)}
        onHover={onHover}
      />
      {steps.map((step) => (
        <SectionShell
          key={step}
          step={step}
          icon={null}
          title={t(KEYS.step(step))}
          onHover={onHover}
        />
      ))}
    </div>
  );
}
