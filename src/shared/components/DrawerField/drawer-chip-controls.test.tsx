import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { type DrawerChipOption, DrawerChips } from './drawer-chip-controls.tsx';

type Gender = 'female' | 'male' | 'other';
type Type = 'basic' | 'standard' | 'premium';

const GENDERS: readonly DrawerChipOption<Gender>[] = [
  { value: 'female', label: 'Female', tone: 'blush' },
  { value: 'male', label: 'Male', tone: 'sky' },
  { value: 'other', label: 'Other', tone: 'stone' },
];
const TYPES: readonly DrawerChipOption<Type>[] = [
  { value: 'basic', label: 'Basic', tone: 'lavender' },
  { value: 'standard', label: 'Standard', tone: 'sky' },
  { value: 'premium', label: 'Premium', tone: 'blush' },
];

function OnePick({ clearable = false }: { clearable?: boolean }) {
  const [value, setValue] = useState<Gender | null>(null);
  return (
    <>
      <DrawerChips
        label="Gender"
        options={GENDERS}
        value={value}
        onChange={setValue}
        clearable={clearable}
        testId="gender"
      />
      <output>{value ?? 'none'}</output>
    </>
  );
}

function PickAny({ ordered = false }: { ordered?: boolean }) {
  const [value, setValue] = useState<Type[]>([]);
  return (
    <>
      <DrawerChips
        multiple
        ordered={ordered}
        label="Contact type"
        options={TYPES}
        value={value}
        onChange={setValue}
        testId="types"
      />
      <output>{value.join(',') || 'none'}</output>
    </>
  );
}

describe('DrawerChips — the drawer’s chip field', () => {
  it('names the group by its label and draws each chip in its tone', () => {
    render(<OnePick />);
    const group = screen.getByRole('group', { name: 'Gender' });
    expect(group).toBeInTheDocument();
    const female = screen.getByRole('button', { name: 'Female' });
    expect(female).toHaveAttribute('aria-pressed', 'false');
    expect(female).toHaveAttribute('data-slot', 'pill');
    expect(female.className).toContain('bg-tone-blush');
    expect(screen.getByTestId('gender-male')).toHaveTextContent('Male');
  });

  it('takes one pick; tapping the picked chip keeps it unless the field is clearable', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<OnePick />);
    await user.click(screen.getByRole('button', { name: 'Male' }));
    expect(screen.getByRole('status')).toHaveTextContent('male');
    expect(screen.getByRole('button', { name: 'Male' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(screen.getByRole('button', { name: 'Female' }));
    expect(screen.getByRole('status')).toHaveTextContent('female');
    await user.click(screen.getByRole('button', { name: 'Female' }));
    expect(screen.getByRole('status')).toHaveTextContent('female');
    unmount();

    render(<OnePick clearable />);
    await user.click(screen.getByRole('button', { name: 'Other' }));
    await user.click(screen.getByRole('button', { name: 'Other' }));
    expect(screen.getByRole('status')).toHaveTextContent('none');
  });

  it('takes any number of picks, kept in the options’ order, each picked chip checked', async () => {
    const user = userEvent.setup();
    render(<PickAny />);
    await user.click(screen.getByRole('button', { name: 'Premium' }));
    await user.click(screen.getByRole('button', { name: 'Basic' }));
    expect(screen.getByRole('status')).toHaveTextContent('basic,premium');
    const premium = screen.getByRole('button', { name: 'Premium' });
    expect(premium.querySelector('svg')).not.toBeNull();
    // A picked chip draws the boxed check.
    expect(premium.querySelector('svg')?.getAttribute('class')).toContain(
      'lucide-square-check',
    );
    expect(
      screen.getByRole('button', { name: 'Standard' }).querySelector('svg'),
    ).toBeNull();
    await user.click(premium);
    expect(screen.getByRole('status')).toHaveTextContent('basic');
  });

  it('keeps the picks in pick order when ordered — the first pick leads', async () => {
    const user = userEvent.setup();
    render(<PickAny ordered />);
    await user.click(screen.getByRole('button', { name: 'Premium' }));
    await user.click(screen.getByRole('button', { name: 'Basic' }));
    expect(screen.getByRole('status')).toHaveTextContent('premium,basic');
    await user.click(screen.getByRole('button', { name: 'Premium' }));
    await user.click(screen.getByRole('button', { name: 'Standard' }));
    expect(screen.getByRole('status')).toHaveTextContent('basic,standard');
  });

  it('marks a pick with its own hue’s edge and halo — never its ink — and draws an untoned chip on muted', () => {
    render(
      <DrawerChips
        label="Referrer type"
        options={[
          { value: 'contact', label: 'Contact' },
          { value: 'editor', label: 'Editor' },
        ]}
        value="editor"
        onChange={() => {}}
      />,
    );
    const editor = screen.getByRole('button', { name: 'Editor' });
    // Untoned: stone's edge and halo, not the black `foreground` ring.
    expect(editor).toHaveClass('bg-muted', 'inset-ring-tone-stone-edge', 'ring-3');
    expect(editor).not.toHaveClass('ring-current', 'border-current', 'ring-foreground');
    expect(screen.getByRole('button', { name: 'Contact' }).className).toContain(
      'border-transparent',
    );
  });

  it('can be disabled as a whole', async () => {
    const user = userEvent.setup();
    render(
      <DrawerChips
        label="Gender"
        options={GENDERS}
        value={null}
        onChange={() => {
          throw new Error('a disabled chip changed the field');
        }}
        disabled
      />,
    );
    const female = screen.getByRole('button', { name: 'Female' });
    expect(female).toBeDisabled();
    await user.click(female);
  });

  it('draws the outline look: dashed until picked, then muted on a solid edge, no check', () => {
    render(
      <DrawerChips
        multiple
        variant="outline"
        label="Contact preferences"
        options={[
          { value: 'no-calls', label: 'No calls' },
          { value: 'hindi', label: 'Hindi' },
        ]}
        value={['hindi']}
        onChange={() => {}}
      />,
    );
    const off = screen.getByRole('button', { name: 'No calls' });
    const on = screen.getByRole('button', { name: 'Hindi' });
    expect(off).toHaveClass('h-6', 'border-dashed', 'bg-card');
    expect(on).toHaveClass('bg-muted', 'inset-ring-tone-stone-edge');
    expect(on).not.toHaveClass('border-foreground');
    expect(on).not.toHaveClass('border-dashed');
    expect(on.querySelector('svg')).toBeNull();
  });

  it('draws the button look: 32px and plain until picked, then in its tone', () => {
    render(
      <DrawerChips
        variant="button"
        label="Default channel"
        options={[
          { value: 'whatsapp', label: 'WhatsApp', tone: 'sage' },
          { value: 'call', label: 'Call', tone: 'sky' },
        ]}
        value="whatsapp"
        onChange={() => {}}
      />,
    );
    const on = screen.getByRole('button', { name: 'WhatsApp' });
    const off = screen.getByRole('button', { name: 'Call' });
    expect(on).toHaveClass(
      'h-8',
      'rounded-lg',
      'bg-tone-sage',
      'inset-ring-tone-sage-edge',
    );
    expect(on).not.toHaveClass('border-current');
    expect(on).toHaveAttribute('data-slot', 'button');
    expect(off).toHaveClass('bg-card', 'border-border');
    expect(off).not.toHaveClass('bg-tone-sky');
  });

  it('names a chip’s hint on hover — "20 minutes", "First meeting or editor review"', () => {
    render(
      <DrawerChips
        label="Length"
        options={[
          { value: '20', label: '20 min', hint: '20 minutes' },
          { value: '30', label: '30 min' },
        ]}
        value="20"
        onChange={() => undefined}
        testId="length"
      />,
    );
    expect(screen.getByTestId('length-20')).toHaveAttribute('title', '20 minutes');
    expect(screen.getByTestId('length-30')).not.toHaveAttribute('title');
  });

  it('lets a visible heading name the group (a Filters section label)', () => {
    render(
      <>
        <span id="gender-heading">GENDER</span>
        <DrawerChips
          labelledBy="gender-heading"
          options={GENDERS}
          value={null}
          onChange={() => undefined}
        />
      </>,
    );
    const group = screen.getByRole('group', { name: 'GENDER' });
    expect(group).not.toHaveAttribute('aria-label');
  });

  it('has no axe violations', async () => {
    const { container } = render(<PickAny />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
