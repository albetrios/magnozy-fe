import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Switch } from './switch.tsx';

describe('Switch — its motion (change-motion-polish)', () => {
  it('animates the track’s colour and ring, never `all`', () => {
    render(<Switch aria-label="Reminders" />);
    const track = screen.getByRole('switch', { name: 'Reminders' });
    expect(track).toHaveClass('transition-[background-color,box-shadow]');
    expect(track).not.toHaveClass('transition-all');
  });

  it('moves the thumb by its transform (timed by switch.css)', () => {
    render(<Switch aria-label="Reminders" defaultChecked />);
    const thumb = screen
      .getByRole('switch', { name: 'Reminders' })
      .querySelector('[data-slot="switch-thumb"]');
    expect(thumb).toHaveClass('transition-transform');
  });
});

describe('Switch — the design’s one switch (fwSwitch)', () => {
  it('is the 36×20 track, green when on', () => {
    render(<Switch aria-label="Reminders" defaultChecked />);
    const track = screen.getByRole('switch', { name: 'Reminders' });
    expect(track).toHaveClass('h-5', 'w-9', 'data-[state=checked]:bg-switch-on');
    expect(track.className).not.toContain('bg-primary');
  });
});
