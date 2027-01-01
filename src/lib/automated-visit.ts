/** The slice of `navigator` read here — injectable for tests. */
export interface VisitNavigator {
  userAgent: string;
  webdriver?: boolean;
}

/**
 * Names, in lower case, that only a crawler, a security scanner, a page tester or an automated
 * browser puts in its user agent. Whole product names, never a bare "bot": a phone brand's own
 * name (Cubot) contains it, and a real visitor must never be taken for a machine.
 */
const AUTOMATED_AGENTS = [
  'headlesschrome',
  'phantomjs',
  'puppeteer',
  'playwright',
  'selenium',
  'googlebot',
  'google-inspectiontool',
  'bingbot',
  'yandexbot',
  'duckduckbot',
  'baiduspider',
  'applebot',
  'ahrefsbot',
  'semrushbot',
  'petalbot',
  'mj12bot',
  'dotbot',
  'facebookexternalhit',
  'chrome-lighthouse',
  'pagespeed',
  'gtmetrix',
  'pingdom',
  'uptimerobot',
  'nessus',
  'qualys',
  'acunetix',
  'netsparker',
  'invicti',
  'detectify',
  'burp suite',
  'zap/',
  'nuclei',
  'nikto',
  'sqlmap',
  'wpscan',
  'censysinspect',
  'shodan',
];

/**
 * Whether a program, not a person, drives this browser: the browser says so itself
 * (`navigator.webdriver`, set by WebDriver and by the tools that control Chrome), or its user agent
 * carries the name of a known crawler, scanner or page tester.
 *
 * @remarks A scanner that hides both signs is not recognised: it looks like a person, and hiding a
 * person's report would be the worse mistake.
 *
 * @param navigatorLike - The navigator to read; the browser's own by default.
 * @returns True for a known automated visit.
 */
export function isAutomatedVisit(
  navigatorLike: VisitNavigator = globalThis.navigator,
): boolean {
  if (navigatorLike.webdriver === true) return true;
  const userAgent = navigatorLike.userAgent.toLowerCase();
  return AUTOMATED_AGENTS.some((name) => userAgent.includes(name));
}
