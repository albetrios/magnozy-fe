import { fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { PlanLockableFeature } from '../../plan-locks.ts';
import { StartPicker } from './StartPicker.tsx';

const plan = vi.hoisted(() => ({ locks: new Set<PlanLockableFeature>() }));
vi.mock('../../hooks/usePlanLocks/index.ts', () => ({ usePlanLocks: () => plan.locks }));

const renderPicker = (onPick = vi.fn()) =>
  renderWithProviders(
    <StartPicker open onOpenChange={vi.fn()} handle="nora.studio" onPick={onPick} />,
  );

describe('StartPicker', () => {
  afterEach(() => {
    plan.locks = new Set();
  });

  it('says on the email recipe that it needs the Creator plan, only when the plan lacks it (AU-L3)', async () => {
    const { unmount } = renderPicker();
    expect(
      await screen.findByTestId('new-automation-row-recipe-email'),
    ).not.toHaveTextContent('Creator plan');
    unmount();
    plan.locks = new Set(['email_ask']);
    renderPicker();
    expect(
      await screen.findByTestId('new-automation-row-recipe-email'),
    ).toHaveTextContent('Creator plan');
  });

  it('says nothing of the plan in "Change", which takes only the way to start (AU-L3)', async () => {
    plan.locks = new Set(['email_ask']);
    renderWithProviders(
      <StartPicker
        open
        mode="switch"
        onOpenChange={vi.fn()}
        handle="nora.studio"
        onPick={vi.fn()}
      />,
    );
    expect(
      await screen.findByTestId('new-automation-row-recipe-email'),
    ).not.toHaveTextContent('Creator plan');
  });

  it('opens on Reel or post', async () => {
    renderPicker();
    expect(
      await screen.findByTestId('new-automation-row-recipe-link'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('new-automation-place-post')).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('switches place with a digit key outside the search', async () => {
    renderPicker();
    const tab = await screen.findByTestId('new-automation-place-post');
    fireEvent.keyDown(tab, { key: '6' });
    expect(
      await screen.findByTestId('new-automation-row-dm_keyword'),
    ).toBeInTheDocument();
  });

  it('switches place with a digit key typed into the empty search', async () => {
    renderPicker();
    const search = await screen.findByTestId('new-automation-search');
    fireEvent.keyDown(search, { key: '6' });
    expect(
      await screen.findByTestId('new-automation-row-dm_keyword'),
    ).toBeInTheDocument();
    expect(search).toHaveValue('');
  });

  it('picks a row', async () => {
    const onPick = vi.fn();
    renderPicker(onPick);
    fireEvent.click(await screen.findByTestId('new-automation-row-comment'));
    expect(onPick).toHaveBeenCalledWith(expect.objectContaining({ id: 'comment' }));
  });

  it('never offers New follower (D11)', async () => {
    renderPicker();
    fireEvent.click(await screen.findByTestId('new-automation-place-other'));
    expect(
      screen.queryByTestId('new-automation-row-new_follower'),
    ).not.toBeInTheDocument();
  });

  it('shows the empty search state', async () => {
    renderPicker();
    fireEvent.change(await screen.findByTestId('new-automation-search'), {
      target: { value: 'zzzz' },
    });
    expect(await screen.findByTestId('new-automation-empty')).toBeInTheDocument();
  });
});
