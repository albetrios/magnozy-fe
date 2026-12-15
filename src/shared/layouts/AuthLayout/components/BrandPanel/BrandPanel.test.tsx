import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { PRODUCT_NAME } from '@/lib/product-identity.ts';

import {
  AuthLogo,
  BrandCard,
  BrandHeadline,
  BrandMark,
  BrandPanel,
} from './BrandPanel.tsx';

describe('BrandPanel', () => {
  it('is a named aside holding the logo, its body and the trust line', async () => {
    render(
      <BrandPanel label="What magnozy does">
        <p>Story body</p>
      </BrandPanel>,
    );
    const panel = await screen.findByRole('complementary', { name: 'What magnozy does' });
    expect(panel).toHaveAttribute('data-testid', 'brand-panel');
    expect(screen.getByText('Story body')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: PRODUCT_NAME })).toBeInTheDocument();
  });

  it('names the logo once and hides its parts', () => {
    render(<AuthLogo />);
    const logo = screen.getByTestId('auth-logo');
    expect(logo).toHaveAttribute('role', 'img');
    expect(logo).toHaveAttribute('aria-label', PRODUCT_NAME);
    for (const part of logo.children) expect(part).toHaveAttribute('aria-hidden', 'true');
  });

  it('marks a headline word with its tone and sizes the headline', () => {
    render(
      <BrandHeadline size="small">
        Reply to <BrandMark tone="mint">every</BrandMark> comment
      </BrandHeadline>,
    );
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveAttribute('data-size', 'small');
    expect(screen.getByText('every')).toHaveAttribute('data-tone', 'mint');
  });

  it('renders a card with its heading', () => {
    render(
      <BrandCard heading="Step one">
        <p>Card body</p>
      </BrandCard>,
    );
    expect(screen.getByText('Step one')).toBeInTheDocument();
    expect(screen.getByText('Card body')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <BrandPanel label="What magnozy does">
        <BrandHeadline>Story</BrandHeadline>
      </BrandPanel>,
    );
    await screen.findByTestId('brand-panel');
    expect(await axe(container)).toHaveNoViolations();
  });
});
