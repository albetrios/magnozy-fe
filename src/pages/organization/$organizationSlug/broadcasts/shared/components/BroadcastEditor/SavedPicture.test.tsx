import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { SavedPicture } from './SavedPicture.tsx';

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
