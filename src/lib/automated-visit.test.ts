import { describe, expect, it } from 'vitest';

import { isAutomatedVisit } from './automated-visit.ts';

const CHROME_ON_MAC =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36';

describe('isAutomatedVisit', () => {
  it.each([
    ['Chrome on a Mac', CHROME_ON_MAC],
    [
      'Safari on an iPhone',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1',
    ],
    [
      'the Instagram in-app browser',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/23B85 Instagram 410.0.0.29.70 (iPhone17,1; iOS 26_1; en_US)',
    ],
    [
      'Firefox',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0',
    ],
    [
      'a phone whose brand name ends in "bot"',
      'Mozilla/5.0 (Linux; Android 14; CUBOT KINGKONG 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Mobile Safari/537.36',
    ],
  ])('counts %s as a person', (_name, userAgent) => {
    expect(isAutomatedVisit({ userAgent, webdriver: false })).toBe(false);
  });

  it('recognises a browser that says a program drives it', () => {
    expect(isAutomatedVisit({ userAgent: CHROME_ON_MAC, webdriver: true })).toBe(true);
  });

  it.each([
    CHROME_ON_MAC.replace('Chrome/', 'HeadlessChrome/'),
    `${CHROME_ON_MAC} (compatible; Detectify)`,
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    `${CHROME_ON_MAC} Chrome-Lighthouse`,
    'Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/41.0 Safari/537.21 Acunetix',
  ])('recognises the known scanner or crawler in %s', (userAgent) => {
    expect(isAutomatedVisit({ userAgent, webdriver: false })).toBe(true);
  });
});
