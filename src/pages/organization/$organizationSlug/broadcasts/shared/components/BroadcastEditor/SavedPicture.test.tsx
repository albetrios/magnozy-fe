import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { CardPicture, SavedPicture } from './SavedPicture.tsx';

const { getUrlMock } = vi.hoisted(() => ({ getUrlMock: vi.fn() }));
vi.mock('@/shared/api/uploads-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getUploadDownloadUrl: getUrlMock,
}));

describe('SavedPicture', () => {
  beforeEach(() => {
    getUrlMock.mockReset();
  });

  it('shows the saved picture through its signed link', async () => {
    getUrlMock.mockResolvedValue('https://files.example.com/upl_1?sig=x');
    renderWithProviders(<SavedPicture uploadId="upl_1" />);
    const picture = await screen.findByTestId('broadcast-saved-picture');
    expect(picture).toHaveAttribute('src', 'https://files.example.com/upl_1?sig=x');
    expect(getUrlMock).toHaveBeenCalledWith('upl_1');
  });

  it('keeps the placeholder when magnozy-be issues no link', async () => {
    getUrlMock.mockResolvedValue(null);
    renderWithProviders(<SavedPicture uploadId="upl_1" />);
    const placeholder = await screen.findByTestId('broadcast-saved-picture-placeholder');
    expect(placeholder).toHaveAccessibleName('Picture');
    await vi.waitFor(() => expect(getUrlMock).toHaveBeenCalled());
    expect(screen.queryByTestId('broadcast-saved-picture')).not.toBeInTheDocument();
  });
});

describe('CardPicture', () => {
  beforeEach(() => {
    getUrlMock.mockReset();
  });

  it('shows a picture picked on this device from its local address', async () => {
    renderWithProviders(
      <CardPicture
        image={{ url: 'blob:hero', name: 'hero.png', file: null, uploadId: null }}
        alt="hero.png"
      />,
    );
    expect(await screen.findByAltText('hero.png')).toHaveAttribute('src', 'blob:hero');
    expect(getUrlMock).not.toHaveBeenCalled();
  });

  it("shows a reopened card's saved upload with the alt it is given", async () => {
    getUrlMock.mockResolvedValue('https://files.example.com/upl_1?sig=x');
    renderWithProviders(
      <CardPicture image={{ url: '', name: '', file: null, uploadId: 'upl_1' }} alt="" />,
    );
    const picture = await screen.findByTestId('broadcast-saved-picture');
    expect(picture).toHaveAttribute('src', 'https://files.example.com/upl_1?sig=x');
    expect(picture).toHaveAttribute('alt', '');
  });
});
