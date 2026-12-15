import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { act, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { PRODUCT_NAME } from '@/lib/product-identity.ts';
import { pickerTestIds } from '@/shared/components/Picker/index.ts';
import { useLocaleStore } from '@/shared/store/useLocaleStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { AuthLayout, OnboardingLayout } from './AuthLayout.tsx';

const platformOverrides = vi.hoisted(() => ({ themeLock: false }));
// The deployment's theme lock (`VITE_THEME_LOCK`), read per render.
vi.mock('@/core/config/env.ts', async (importOriginal) => {
  const actual = await importOriginal<{ platformConfig: Record<string, unknown> }>();
  return {
    ...actual,
    platformConfig: {
      ...actual.platformConfig,
      get themeLock() {
        return platformOverrides.themeLock;
      },
    },
  };
});

const LANGUAGE = pickerTestIds('auth-locale-select');

describe('AuthLayout', () => {
  beforeEach(() => {
    platformOverrides.themeLock = false;
    useLocaleStore.setState({ locale: 'en', textDirection: 'auto' });
  });

  it('renders the layout shell and its children', async () => {
    const { findByTestId, getByText } = renderWithProviders(
      <AuthLayout>
        <div data-testid="child">Form content</div>
      </AuthLayout>,
    );

    expect(await findByTestId('auth-layout')).toBeInTheDocument();
    expect(await findByTestId('auth-form-container')).toBeInTheDocument();
    expect(getByText('Form content')).toBeInTheDocument();
  });

  it('is the split auth shell: the brand panel, the column logo and controls, the form', async () => {
    const { findByTestId, getByTestId } = renderWithProviders(
      <AuthLayout>
        <span>child</span>
      </AuthLayout>,
    );

    const layout = await findByTestId('auth-layout');
    expect(layout).toHaveClass('auth-layout');
    expect(layout).toHaveAttribute('data-variant', 'sign-in');
    // The brand panel names itself and carries the story carousel.
    const panel = getByTestId('brand-panel');
    expect(panel.tagName).toBe('ASIDE');
    // auth-layout.css hides the panel below 900px (jsdom has no width), so it is
    // looked up among hidden nodes; from 900px it is this named landmark.
    expect(getComputedStyle(panel).display).toBe('none');
    expect(panel).toBe(within(layout).getByRole('complementary', { hidden: true }));
    expect(panel).toHaveAttribute('aria-label', 'What magnozy does');
    expect(within(panel).getByTestId('brand-carousel')).toBeInTheDocument();
    expect(within(panel).getAllByTestId('brand-carousel-dot')).toHaveLength(4);
    // The column's logo (hidden by CSS while the panel draws it).
    expect(
      within(layout).getAllByRole('img', { name: PRODUCT_NAME }).length,
    ).toBeGreaterThan(0);
    const controls = getByTestId('public-frame-controls');
    expect(within(controls).getByTestId('theme-toggle')).toBeInTheDocument();
    expect(within(layout).getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(getByTestId('privacy-choices').closest('footer')).toHaveClass(
      'auth-layout-footer',
    );
  });

  it('is two columns from 900px and one below, in its own stylesheet', () => {
    const css = readFileSync(
      join(process.cwd(), 'src/shared/layouts/AuthLayout/auth-layout.css'),
      'utf8',
    ).replaceAll(/\s+/g, ' ');
    expect(css).toContain(
      '@media (min-width: 56.25rem) { .auth-brand-panel { display: flex; }',
    );
    expect(css).toContain('flex: 0 0 46%;');
    expect(css).toContain('max-width: 410px;');
  });

  it('the onboarding variant draws the companion and the step band instead of the carousel', async () => {
    const { findByTestId, getByTestId, getByRole, queryByTestId, getByText } =
      renderWithProviders(
        <OnboardingLayout panel={<p>companion</p>} band="Step 2 of 4">
          <span>child</span>
        </OnboardingLayout>,
      );
    expect(await findByTestId('auth-layout')).toHaveAttribute(
      'data-variant',
      'onboarding',
    );
    const panel = getByTestId('brand-panel');
    expect(panel).toBe(getByRole('complementary', { hidden: true }));
    expect(panel).toHaveAttribute('aria-label', 'Setup progress');
    expect(getByText('companion')).toBeInTheDocument();
    expect(queryByTestId('brand-carousel')).not.toBeInTheDocument();
    expect(getByTestId('auth-layout-band')).toHaveTextContent('Step 2 of 4');
  });

  it('on a theme-locked deployment, the header keeps the language picker and drops the theme toggle', async () => {
    platformOverrides.themeLock = true;
    const { findByTestId, getByTestId } = renderWithProviders(
      <AuthLayout>
        <span>child</span>
      </AuthLayout>,
    );

    expect(await findByTestId('auth-layout')).toBeInTheDocument();
    const controls = getByTestId('public-frame-controls');
    expect(await within(controls).findByTestId(LANGUAGE.trigger)).toBeInTheDocument();
    expect(within(controls).queryByTestId('theme-toggle')).not.toBeInTheDocument();
  });

  it('shows the auth language picker in multi-locale builds, and it switches the UI', async () => {
    const user = userEvent.setup();
    const { findByTestId } = renderWithProviders(
      <AuthLayout>
        <div>child</div>
      </AuthLayout>,
    );
    expect(await findByTestId('auth-layout')).toBeInTheDocument();
    // The picker loads on its own; until then an inert copy of its trigger holds the spot.
    const trigger = await findByTestId(LANGUAGE.trigger);
    expect(trigger).toHaveAccessibleName(/English/);

    await user.click(trigger);
    await user.click(await findByTestId(LANGUAGE.option('de')));
    await waitFor(() => expect(useLocaleStore.getState().locale).toBe('de'));
    await act(() => useLocaleStore.getState().setLocale('en'));
  });

  it('has no accessibility violations', async () => {
    const { container, findByTestId } = renderWithProviders(
      <AuthLayout>
        <div>child</div>
      </AuthLayout>,
    );
    await findByTestId('auth-layout');

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
