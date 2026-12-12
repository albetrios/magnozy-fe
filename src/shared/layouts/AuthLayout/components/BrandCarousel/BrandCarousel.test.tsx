import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BrandCarousel } from './BrandCarousel.tsx';

/** The panel (and its rotation) lives from 900px; jsdom matches no media query. */
function setViewport({ wide }: { wide: boolean }) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: wide && query === '(min-width: 56.25rem)',
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
}

describe('BrandCarousel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setViewport({ wide: true });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function activeIndex(scenes: HTMLElement[]): number {
    return scenes.findIndex((scene) => scene.getAttribute('data-on') === 'true');
  }

  it('shows one scene at a time and turns every 4000ms', () => {
    const { getAllByTestId } = render(<BrandCarousel />);
    const scenes = getAllByTestId('brand-carousel-scene');
    expect(scenes).toHaveLength(4);
    expect(activeIndex(scenes)).toBe(0);
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(activeIndex(getAllByTestId('brand-carousel-scene'))).toBe(1);
  });

  it('stays still below 900px, where the panel is not drawn', () => {
    setViewport({ wide: false });
    const { getAllByTestId } = render(<BrandCarousel />);
    act(() => {
      vi.advanceTimersByTime(12000);
    });
    expect(activeIndex(getAllByTestId('brand-carousel-scene'))).toBe(0);
  });

  it('stays still without autoplay (two-factor)', () => {
    const { getAllByTestId } = render(<BrandCarousel autoplay={false} />);
    act(() => {
      vi.advanceTimersByTime(12000);
    });
    expect(activeIndex(getAllByTestId('brand-carousel-scene'))).toBe(0);
  });

  it('a dot picks its scene; pause stops the rotation', () => {
    const { getAllByTestId, getByTestId } = render(<BrandCarousel />);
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
