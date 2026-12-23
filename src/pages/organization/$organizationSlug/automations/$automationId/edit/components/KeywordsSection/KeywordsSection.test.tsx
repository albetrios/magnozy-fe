import { createEvent, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { notify } from '@/shared/notify/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { BuilderTestForm } from '../BuilderSections/BuilderTestForm.tsx';
import { suggestionsFor } from './keyword-suggestions.ts';
import { KeywordsSection } from './KeywordsSection.tsx';

describe('KeywordsSection', () => {
  it('suggests words per family', () => {
    expect(suggestionsFor('dms')).toContain('pricing');
    expect(suggestionsFor('live')).toContain('link');
  });

  it('adds a suggestion and marks it used', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <KeywordsSection />
      </BuilderTestForm>,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Add link' }));
    expect(
      await screen.findByRole('button', { name: 'Already added: link' }),
    ).toBeDisabled();
  });

  it('shows the words alone, without the answer-anything switch', async () => {
    renderWithProviders(
      <BuilderTestForm>
        <KeywordsSection />
      </BuilderTestForm>,
    );
    expect(await screen.findByTestId('builder-keywords')).toBeInTheDocument();
    expect(screen.queryByTestId('builder-anything')).not.toBeInTheDocument();
  });

  it('lets an answer-anything automation switch back to words', async () => {
    renderWithProviders(
      <BuilderTestForm values={{ ...testValues(), answersAnything: true }}>
        <KeywordsSection />
      </BuilderTestForm>,
    );
    expect(screen.queryByTestId('builder-keywords')).not.toBeInTheDocument();
    fireEvent.click(await screen.findByTestId('builder-anything'));
    expect(await screen.findByTestId('builder-keywords')).toBeInTheDocument();
  });

  const openWords = async () => {
    renderWithProviders(
      <BuilderTestForm values={{ ...testValues(), keywords: [] }}>
        <KeywordsSection />
      </BuilderTestForm>,
    );
    return (await screen.findByTestId('builder-keywords')) as HTMLInputElement;
  };
  const chips = () =>
    screen
      .queryAllByRole('button', { name: /^Remove keyword / })
      .map((button) => button.getAttribute('aria-label')?.replace('Remove keyword ', ''));

  it.each(['Enter', 'blur'])('makes one chip per word on %s (#18)', async (how) => {
    const input = await openWords();
    fireEvent.change(input, { target: { value: 'price, cost, rate' } });
    if (how === 'Enter') fireEvent.keyDown(input, { key: 'Enter' });
    else fireEvent.blur(input);
    expect(chips()).toEqual(['price', 'cost', 'rate']);
    expect(input).toHaveValue('');
  });

  it('takes a long pasted list whole, its lines as words (#18)', async () => {
    const input = await openWords();
    expect(input).not.toHaveAttribute('maxlength');
    fireEvent.change(input, { target: { value: 'link, ' } });
    input.setSelectionRange(6, 6);
    const words = Array.from({ length: 30 }, (_, index) => `word ${index}`);
    fireEvent.paste(input, { clipboardData: { getData: () => words.join('\n') } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(chips()).toEqual(['link', ...words]);
  });

  it('keeps a word that is too long in the box and says so (#18)', async () => {
    const info = vi.spyOn(notify, 'info').mockImplementation(() => '');
    const input = await openWords();
    const long = 'x'.repeat(101);
    fireEvent.change(input, { target: { value: `price, ${long}` } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(chips()).toEqual(['price']);
    expect(input).toHaveValue(long);
    expect(info).toHaveBeenCalledWith('A keyword can have up to 100 characters');
    info.mockRestore();
  });

  // The three say what tryMatch (and magnozy-be) does in each mode (#19).
  it.each([
    ['similar', 'Close spellings of longer words count too.'],
    ['contains', 'A message counts when it has one of them, spelled the same.'],
    ['exact', 'The whole message must be one of them.'],
  ] as const)('says what is true of the words when %s', async (keywordMode, ending) => {
    renderWithProviders(
      <BuilderTestForm values={{ ...testValues(), keywordMode }}>
        <KeywordsSection />
      </BuilderTestForm>,
    );
    expect(
      await screen.findByText(
        `Add every word people may use, with commas between them. ${ending}`,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/mean the same/)).not.toBeInTheDocument();
  });

  it('asks for no words while any message is answered (#19)', async () => {
    renderWithProviders(
      <BuilderTestForm values={{ ...testValues(), answersAnything: true }}>
        <KeywordsSection />
      </BuilderTestForm>,
    );
    expect(await screen.findByTestId('builder-anything')).toBeInTheDocument();
    expect(screen.queryByText(/Add (the|every) word/)).not.toBeInTheDocument();
  });

  it.each([
    ['comment', true],
    ['ad_comment', true],
    ['live_comment', false],
  ] as const)('offers "Hide their comment" for %s: %s (#37)', async (start, shown) => {
    renderWithProviders(
      <BuilderTestForm values={testValues(start)}>
        <KeywordsSection />
      </BuilderTestForm>,
    );
    await screen.findByTestId('builder-keywords');
    expect(screen.queryAllByTestId('builder-hide-comment')).toHaveLength(shown ? 1 : 0);
  });

  it('leaves Enter to the keyboard while it composes a word (#18)', async () => {
    const input = await openWords();
    fireEvent.change(input, { target: { value: '価格' } });
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    expect(chips()).toEqual([]);
    expect(input).toHaveValue('価格');
    fireEvent.compositionEnd(input);
    fireEvent.keyUp(input, { key: 'Enter' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(chips()).toEqual(['価格']);
  });

  it('adds the word on a plain Enter right after the composition, as Chrome sends it for Korean (#18)', async () => {
    const input = await openWords();
    fireEvent.change(input, { target: { value: '가격' } });
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    fireEvent.compositionEnd(input);
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(chips()).toEqual(['가격']);
  });

  it('leaves the Enter that Safari sends after it ended the composition (#18)', async () => {
    vi.stubGlobal('GestureEvent', class {});
    const input = await openWords();
    fireEvent.change(input, { target: { value: '価格' } });
    fireEvent.compositionEnd(input);
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(chips()).toEqual([]);
    expect(input).toHaveValue('価格');
    fireEvent.keyUp(input, { key: 'Enter' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(chips()).toEqual(['価格']);
    vi.unstubAllGlobals();
  });

  it('adds the word on Enter after a click ended the composition a while ago (#18)', async () => {
    vi.stubGlobal('GestureEvent', class {});
    const input = await openWords();
    fireEvent.change(input, { target: { value: '価格' } });
    const end = createEvent.compositionEnd(input);
    Object.defineProperty(end, 'timeStamp', { value: performance.now() - 5000 });
    fireEvent(input, end);
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(chips()).toEqual(['価格']);
    vi.unstubAllGlobals();
  });
});
