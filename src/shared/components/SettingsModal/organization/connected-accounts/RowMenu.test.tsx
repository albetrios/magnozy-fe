import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { Pause, X } from '@/shared/icons/index.ts';

const { media } = vi.hoisted(() => ({ media: { desktop: true } }));

vi.mock('@/shared/hooks/useMediaQuery/index.ts', () => ({
  MEDIA_QUERIES: { desktop: '(min-width: 48rem)' },
  useMediaQuery: () => media.desktop,
}));

import { RowMenu } from './RowMenu.tsx';

const onPause = vi.fn();
const onDisconnect = vi.fn();

function renderMenu() {
  return render(
    <RowMenu
      label="More for @studio"
      title="@studio"
      testId="row-menu"
      items={[
        { label: 'Pause', icon: Pause, onSelect: onPause, testId: 'row-menu-pause' },
        {
          label: 'Disconnect',
          icon: X,
          danger: true,
          onSelect: onDisconnect,
          testId: 'row-menu-disconnect',
        },
      ]}
    />,
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  media.desktop = true;
});

describe('RowMenu', () => {
  it('renders a named trigger with no menu open', async () => {
    const { container } = renderMenu();
    expect(screen.getByRole('button', { name: 'More for @studio' })).toBeInTheDocument();
    expect(screen.queryByTestId('row-menu-pause')).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('opens a dropdown of the items on desktop and runs the chosen one', async () => {
    const user = userEvent.setup();
    renderMenu();
    await user.click(screen.getByTestId('row-menu'));
    const items = await screen.findAllByRole('menuitem');
    expect(items.map((item) => item.textContent)).toEqual(['Pause', 'Disconnect']);
    await user.click(screen.getByTestId('row-menu-disconnect'));
    expect(onDisconnect).toHaveBeenCalledOnce();
    expect(onPause).not.toHaveBeenCalled();
  });

  it('opens a titled bottom sheet on a phone and closes it on select', async () => {
    media.desktop = false;
    const user = userEvent.setup();
    renderMenu();
    await user.click(screen.getByTestId('row-menu'));
    expect(await screen.findByRole('dialog', { name: '@studio' })).toBeInTheDocument();
    await user.click(screen.getByTestId('row-menu-pause'));
    expect(onPause).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
