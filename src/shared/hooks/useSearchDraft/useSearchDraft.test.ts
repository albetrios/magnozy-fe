import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useSearchDraft } from './useSearchDraft.ts';

/** The box over a URL that answers only when told to, trimmed as the pages' search readers do. */
function openBox({ value = '', settleMs = 0 } = {}) {
  const onSearch = vi.fn();
  const box = renderHook(
    (props: { value: string }) => useSearchDraft({ ...props, onSearch, settleMs }),
    { initialProps: { value } },
  );
  return {
    onSearch,
    draft: () => box.result.current.draft,
    type: (text: string) => act(() => box.result.current.type(text)),
    url: (next: string) => box.rerender({ value: next }),
    unmount: box.unmount,
  };
}

describe('useSearchDraft', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps the space of a two-word name typed key by key (#26)', () => {
    const box = openBox();
    let typed = '';
    for (const key of 'board numbers') {
      typed += key;
      box.type(typed);
      box.url(typed.trim());
      expect(box.draft()).toBe(typed);
    }
    expect(box.onSearch).toHaveBeenLastCalledWith('board numbers');
  });

  it('keeps a space typed just before a pause', () => {
    const box = openBox({ settleMs: 250 });
    box.type('board ');
    act(() => vi.advanceTimersByTime(250));
    expect(box.onSearch).toHaveBeenCalledWith('board');
    box.url('board');
    expect(box.draft()).toBe('board ');
  });

  it('never loses letters when the URL answers late', () => {
    const box = openBox();
    box.type('b');
    box.type('bo');
    box.type('boa');
    box.url('b');
    expect(box.draft()).toBe('boa');
    box.url('boa');
    expect(box.draft()).toBe('boa');
  });

  it('adopts a change from elsewhere, an earlier search included', () => {
    const box = openBox();
    box.type('bo');
    box.url('bo');
    box.type('boa');
    box.url('boa');
    box.url('bo');
    expect(box.draft()).toBe('bo');
    box.url('');
    expect(box.draft()).toBe('');
  });

  it('forgets what it sent once the URL has the last of it, a repeated text included', () => {
    const box = openBox();
    box.type('b');
    box.type('');
    box.type('b');
    box.url('b');
    box.url('');
    expect(box.draft()).toBe('');
  });

  it('drops a search still settling when another one is adopted, and on unmount', () => {
    const box = openBox({ value: 'old', settleMs: 250 });
    box.type('old new');
    box.url('');
    act(() => vi.advanceTimersByTime(500));
    expect(box.onSearch).not.toHaveBeenCalled();
    expect(box.draft()).toBe('');

    box.type('gone');
    box.unmount();
    vi.advanceTimersByTime(500);
    expect(box.onSearch).not.toHaveBeenCalled();
  });

  it('sends one search once typing settles, and none for a space alone', () => {
    const box = openBox({ value: 'board', settleMs: 250 });
    box.type('board ');
    act(() => vi.advanceTimersByTime(250));
    expect(box.onSearch).not.toHaveBeenCalled();
    box.type('board n');
    box.type('board nu');
    act(() => vi.advanceTimersByTime(250));
    expect(box.onSearch).toHaveBeenCalledTimes(1);
    expect(box.onSearch).toHaveBeenCalledWith('board nu');
  });
});
