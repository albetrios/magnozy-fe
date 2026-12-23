import { expect, type Locator, type Page, test } from '@playwright/test';

import { hideDevtools, openNewOrganization } from '@/tests/utils/e2e-app.ts';
import { navigateInApp } from '@/tests/utils/e2e-auth.ts';
import { byTestId } from '@/tests/utils/e2e-hybrid.ts';
import { INBOX_CHAT, INBOX_MEDIA_TILES, mockInboxChat } from '@/tests/utils/e2e-inbox.ts';

/**
 * On a phone an open chat is a layer over the whole shell (`z-thread`). Whatever opens from it
 * must be above it (Round 3 bug 5: the larger view of a photo opened behind the chat, so a tap
 * did nothing). jsdom has no layout and no stacking, so this asks the browser what is on top.
 */
const PHONE = { width: 390, height: 844 };
const TABLET = { width: 768, height: 1024 };

/** Opens the chat from the list side of history: list → chat. Returns the chat's path. */
async function openChat(page: Page): Promise<string> {
  await hideDevtools(page);
  const { slug } = await openNewOrganization(page);
  await mockInboxChat(page);
  await navigateInApp(page, `/organization/${slug}/inbox`);
  await byTestId(page, `inbox-convo-${INBOX_CHAT.id}`).click();
  await expectChatReady(page);
  return new URL(page.url()).pathname;
}

/** Every tile is drawn, and the log keeps its size: the reply box and the pictures have loaded. */
async function expectChatReady(page: Page): Promise<void> {
  await expect(tiles(page)).toHaveCount(INBOX_MEDIA_TILES.length, { timeout: 15_000 });
  let before = '';
  await expect
    .poll(
      async () => {
        const now = await page
          .getByTestId('inbox-log')
          .evaluate((log) => `${log.clientHeight} of ${log.scrollHeight}`);
        const isSettled = now === before;
        before = now;
        return isSettled;
      },
      { intervals: [400] },
    )
    .toBe(true);
}

/** The chat's pictures and videos, in the order of `INBOX_MEDIA_TILES`. */
const tiles = (page: Page) => page.locator('[data-slot="message-media"]');

/** The open larger view: a Radix dialog (the cookie card is a `<dialog>` with no `role`). */
const mediaView = (page: Page) => page.locator('[role="dialog"]');

/**
 * What each of five points of `overlay` shows: `true` where the overlay itself is on top. A modal
 * turns pointer events off on `<body>`, and `elementFromPoint` skips what takes none — a chat
 * painted over the modal would not be seen — so they are on while it looks.
 */
async function pointsOnTop(overlay: Locator): Promise<boolean[]> {
  return overlay.evaluate((element) => {
    const box = element.getBoundingClientRect();
    // Inside the rounded corners.
    const inset = Math.min(32, box.width / 4, box.height / 4);
    const points: [number, number][] = [
      [box.left + box.width / 2, box.top + box.height / 2],
      [box.left + inset, box.top + inset],
      [box.right - inset, box.top + inset],
      [box.left + inset, box.bottom - inset],
      [box.right - inset, box.bottom - inset],
    ];
    const { pointerEvents } = document.body.style;
    document.body.style.pointerEvents = 'auto';
    const onTop = points.map(([x, y]) => {
      const top = document.elementFromPoint(x, y);
      return top !== null && element.contains(top);
    });
    document.body.style.pointerEvents = pointerEvents;
    return onTop;
  });
}

/** The overlay is up, wholly inside the screen, and nothing covers it. */
async function expectOnTop(overlay: Locator): Promise<void> {
  await expect(overlay).toBeVisible();
  // Polled: a sheet slides in from below the screen.
  await expect
    .poll(() => pointsOnTop(overlay), { message: 'the overlay is above the chat' })
    .toEqual([true, true, true, true, true]);
  await expect(overlay).toBeInViewport({ ratio: 0.99 });
}

/** Where the chat is scrolled to. */
const scrollPlace = (page: Page) =>
  page.getByTestId('inbox-log').evaluate((log) => log.scrollTop);

/** The place of the entry shown now in the tab's history (TanStack Router's own count). */
const historyPlace = (page: Page) =>
  page.evaluate(() => (history.state as { __TSR_index: number }).__TSR_index);

/** Scrolls the log so the tile is in the middle, away from the newest message. */
async function bringToMiddle(tile: Locator): Promise<void> {
  await tile.evaluate((element) => element.scrollIntoView({ block: 'center' }));
}

test.describe('An open chat on a phone', () => {
  test.use({ viewport: PHONE, hasTouch: true, isMobile: true });

  test('every photo, video, post and story opens its larger view above the chat', async ({
    page,
  }) => {
    const chat = await openChat(page);
    for (const [index, name] of INBOX_MEDIA_TILES.entries()) {
      await test.step(name, async () => {
        const tile = tiles(page).nth(index);
        await bringToMiddle(tile);
        const place = await scrollPlace(page);
        await tile.tap();
        await expectOnTop(mediaView(page));
        // The whole picture, none of it cut off.
        await expect(mediaView(page).locator('img, video')).toBeInViewport({
          ratio: 0.99,
        });
        await page.keyboard.press('Escape');
        await expect(mediaView(page)).toHaveCount(0);
        expect(new URL(page.url()).pathname).toBe(chat);
        expect(await scrollPlace(page)).toBe(place);
      });
    }
  });

  test('a shared post’s caption opens the post above the chat too', async ({ page }) => {
    await openChat(page);
    const lines = page.getByTestId('inbox-shared-post-caption');
    await bringToMiddle(lines);
    await lines.tap();
    await expectOnTop(mediaView(page));
    await expect(mediaView(page).getByText('Festive sale: 30% off')).toBeInViewport();
    await page.goBack();
    await expect(mediaView(page)).toHaveCount(0);
    await expectChatReady(page);
  });

  const waysToClose: Record<string, (page: Page) => Promise<unknown>> = {
    'its close button': (page) =>
      mediaView(page).getByRole('button', { name: 'Close' }).tap(),
    'the browser’s Back': (page) => page.goBack(),
    Escape: (page) => page.keyboard.press('Escape'),
  };
  for (const [way, close] of Object.entries(waysToClose)) {
    test(`${way} closes the larger view on the same chat and scroll place, twice in a row`, async ({
      page,
    }) => {
      const chat = await openChat(page);
      const entry = await historyPlace(page);
      for (const index of [0, 7]) {
        const tile = tiles(page).nth(index);
        await bringToMiddle(tile);
        const place = await scrollPlace(page);
        await tile.tap();
        await expectOnTop(mediaView(page));
        await close(page);
        await expect(mediaView(page)).toHaveCount(0);
        expect(new URL(page.url()).pathname).toBe(chat);
        expect(await scrollPlace(page)).toBe(place);
        // Nothing left in history between the chat and the list.
        await expect.poll(() => historyPlace(page)).toBe(entry);
      }
      await page.goBack();
      await expect(byTestId(page, 'inbox-list')).toBeVisible();
      await expect(tiles(page)).toHaveCount(0);
    });
  }

  test('Back closes the larger view of a chat opened from a link, and stays in the chat', async ({
    page,
  }) => {
    const chat = await openChat(page);
    // A load of its own: the entry before it belongs to another document.
    await page.goto('about:blank');
    await page.goto(chat);
    await expectChatReady(page);
    await bringToMiddle(tiles(page).first());
    const place = await scrollPlace(page);
    await tiles(page).first().tap();
    await expectOnTop(mediaView(page));
    await page.goBack();
    await expect(mediaView(page)).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe(chat);
    expect(await scrollPlace(page)).toBe(place);
  });

  /** Every other overlay that opens over an open chat: how it opens, and what must be on top. */
  const overlays: Record<
    string,
    { open: (page: Page) => Promise<unknown>; overlay: (page: Page) => Locator }
  > = {
    'header menu': {
      open: (page) => byTestId(page, 'inbox-more').tap(),
      overlay: (page) => page.getByRole('menu'),
    },
    'attach menu': {
      open: (page) => byTestId(page, 'inbox-attach').tap(),
      overlay: (page) => page.getByRole('menu'),
    },
    'send again confirm': {
      open: (page) => byTestId(page, 'inbox-retry').tap(),
      overlay: (page) => page.getByTestId('inbox-resend-confirm'),
    },
    toast: {
      open: (page) =>
        page.getByTestId('inbox-attach-media-input').setInputFiles({
          name: 'notes.txt',
          mimeType: 'text/plain',
          buffer: Buffer.from('notes'),
        }),
      overlay: (page) => page.locator('[data-sonner-toast]').first(),
    },
    'command palette (a keyboard on the phone)': {
      open: (page) => page.keyboard.press('Control+k'),
      overlay: (page) => page.getByTestId('command-palette'),
    },
    'settings (a link to them)': {
      open: (page) =>
        page.evaluate(() => {
          location.hash = 'settings/account/profile';
        }),
      overlay: (page) => page.getByTestId('settings-modal'),
    },
  };
  test('every other overlay opens above the chat', async ({ page }) => {
    const chat = await openChat(page);
    for (const [name, { open, overlay }] of Object.entries(overlays)) {
      await test.step(name, async () => {
        await open(page);
        await expectOnTop(overlay(page));
        // A toast goes by itself; each other overlay closes on Escape.
        if (name !== 'toast') {
          await page.keyboard.press('Escape');
          await expect(overlay(page)).toHaveCount(0);
        }
        expect(new URL(page.url()).pathname).toBe(chat);
        await expectChatReady(page);
      });
    }
  });
});

test.describe('An open chat on a tablet', () => {
  test.use({ viewport: TABLET, hasTouch: true, isMobile: true });

  test('keeps its popover for a grid tile, with nothing added to history', async ({
    page,
  }) => {
    await openChat(page);
    const entry = await historyPlace(page);
    const gridPhoto = tiles(page).nth(INBOX_MEDIA_TILES.indexOf('grid photo'));
    await bringToMiddle(gridPhoto);
    await gridPhoto.tap();
    const popover = page.locator('[data-slot="popover-content"]');
    await expectOnTop(popover);
    expect(await historyPlace(page)).toBe(entry);
    await page.keyboard.press('Escape');
    await expect(popover).toHaveCount(0);

    await tiles(page).first().tap();
    await expect(mediaView(page)).toHaveCount(0);
  });
});
