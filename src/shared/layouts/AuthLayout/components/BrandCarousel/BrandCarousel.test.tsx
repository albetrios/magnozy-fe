import { act, fireEvent } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BrandCarousel } from './BrandCarousel.tsx';

describe('BrandCarousel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  function activeIndex(scenes: HTMLElement[]): number {
    return scenes.findIndex((scene) => scene.getAttribute('data-on') === 'true');
  }

  it('shows one scene at a time and turns every 4000ms', () => {
    const { getAllByTestId } = renderWithProviders(<BrandCarousel />);
    const scenes = getAllByTestId('brand-carousel-scene');
    expect(scenes).toHaveLength(4);
    expect(activeIndex(scenes)).toBe(0);
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(activeIndex(getAllByTestId('brand-carousel-scene'))).toBe(1);
  });

  it('stays still without autoplay (two-factor)', () => {
    const { getAllByTestId } = renderWithProviders(<BrandCarousel autoplay={false} />);
    act(() => {
      vi.advanceTimersByTime(12000);
    });
    expect(activeIndex(getAllByTestId('brand-carousel-scene'))).toBe(0);
  });

  it('a dot picks its scene; pause stops the rotation', () => {
    const { getAllByTestId, getByTestId } = renderWithProviders(<BrandCarousel />);
    fireEvent.click(getAllByTestId('brand-carousel-dot')[2] as HTMLElement);
    expect(activeIndex(getAllByTestId('brand-carousel-scene'))).toBe(2);
    const pause = getByTestId('brand-carousel-pause');
    fireEvent.click(pause);
    expect(pause).toHaveAccessibleName('Play the scenes');
    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(activeIndex(getAllByTestId('brand-carousel-scene'))).toBe(2);
  });
});
