import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { Switch } from '@/shared/components/ui/switch.tsx';
import { type AppIcon, Mail, Phone } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import { usePlanLocks } from '../../../../shared/hooks/usePlanLocks/index.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import { BUILDER_LIMITS } from '../../edit.contracts.ts';
import { useBuilderField } from '../../hooks/useBuilderField/index.ts';
import { ChipInput } from '../ChipInput/index.ts';
import { CreatorPill } from '../CreatorPill/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';

/** One "Ask for their …" card's content: the switch, the wordings and the line under them. */
interface AskCardProps {
  kind: 'email' | 'phone';
  icon: AppIcon;
  on: boolean;
  onToggle: (on: boolean) => void;
  wordings: string[];
  onWordings: (next: string[]) => void;
  note: string;
  /**
   * The workspace's plan leaves this part off (#39): the "Creator" pill and the upgrade note,
   * and the switch cannot be turned on — one already on (a draft saved before) can be turned off.
   */
  locked: boolean;
  onHover?: SectionHover;
}

/**
 * One option card (prototype `data-fw-jstep` `collect` / `phone`): the title and switch, then
 * the question box — its mono label, the wordings as rows and the "add another" input with the
 * Enter cap — and the note under it. On a plan without the part, the "Creator" pill after the
 * title and the upgrade note under it (automation-builder.md:7,76).
 */
function AskCard({
  kind,
  icon: Icon,
  on,
  onToggle,
  wordings,
  onWordings,
  note,
  locked,
  onHover,
}: AskCardProps) {
  const { t } = useTranslation(BUILDER_NS);
  const title = t(KEYS.collect[kind]);
  const lockNoteId = useId();
  return (
    <SectionShell
      step="collect"
      icon={<Icon />}
      title={title}
      badge={locked ? <CreatorPill testId={`builder-${kind}-creator`} /> : undefined}
      hint={t(KEYS.collect.tip)}
      help={
        locked ? (
          <span id={lockNoteId} data-testid={`builder-${kind}-creator-note`}>
            {t(KEYS.collect.creatorNote)}
          </span>
        ) : undefined
      }
      on={on}
      testId={kind === 'phone' ? `${IDS.section('collect')}-phone` : undefined}
      action={
        <Switch
          checked={on}
          onCheckedChange={onToggle}
          // Locked: it can still be turned off, never on.
          disabled={locked && !on}
          aria-label={title}
          aria-describedby={locked ? lockNoteId : undefined}
          data-testid={`builder-${kind}-switch`}
        />
      }
      onHover={onHover}
    >
      {on ? (
        <>
          <div
            data-slot="card"
            className="bg-card focus-within:border-primary flex flex-col gap-1.5 rounded-lg border-[1.5px] p-2"
          >
            <p className="text-muted-foreground flex items-center gap-1.75 px-1 font-mono text-[0.65625rem] leading-4.5 font-medium tracking-[0.08em] uppercase">
              <Icon aria-hidden className="text-primary size-3.5" />
              {t(KEYS.collect[`${kind}Label`])}
            </p>
            <ChipInput
              bare
              value={wordings}
              onChange={onWordings}
              label={title}
              placeholder={t(KEYS.collect.placeholder)}
              removeLabel={() => t(KEYS.collect.remove)}
              max={BUILDER_LIMITS.wordings}
              maxLength={BUILDER_LIMITS.wording}
              onDuplicate={() => notify.info(t(KEYS.toast.duplicateWord))}
              testId={`builder-${kind}-wordings`}
              enterHint={t(KEYS.keywords.enter)}
              chipClassName="bg-background min-h-8 rounded-sm border ps-3 pe-1"
            />
          </div>
          <p className="text-muted-foreground text-[0.78125rem] leading-[1.4]">{note}</p>
        </>
      ) : null}
    </SectionShell>
  );
}

/**
 * "Ask for their email" and "Ask for their phone number" (data capture), one option card each
 * as in the prototype: up to 10 wordings, one picked each time; email is asked first, then
 * phone. Each is locked on a plan without it (`email_ask` / `phone_ask`, {@link usePlanLocks}).
 */
export function CollectSection({ onHover }: { onHover?: SectionHover }) {
  const { t } = useTranslation(BUILDER_NS);
  const locks = usePlanLocks();
  const [emailOn, setEmailOn] = useBuilderField('emailOn');
  const [emails, setEmails] = useBuilderField('emailWordings');
  const [phoneOn, setPhoneOn] = useBuilderField('phoneOn');
  const [phones, setPhones] = useBuilderField('phoneWordings');
  const help = t(KEYS.collect.help);
  return (
    <>
      <AskCard
        kind="email"
        icon={Mail}
        on={emailOn}
        onToggle={setEmailOn}
        wordings={emails}
        onWordings={setEmails}
        note={help}
        locked={locks.has('email_ask')}
        onHover={onHover}
      />
      <AskCard
        kind="phone"
        icon={Phone}
        on={phoneOn}
        onToggle={setPhoneOn}
        wordings={phones}
        onWordings={setPhones}
        note={emailOn ? `${help} ${t(KEYS.collect.order)}` : help}
        locked={locks.has('phone_ask')}
        onHover={onHover}
      />
    </>
  );
}
