/**
 * The selector fixture check (`selector-fixtures.check.mjs`, run by `pnpm agent-os:check`) on a
 * fixture repository: a clean page tree passes; a page that imports another section's page, a
 * recorded miss the selection still skips, and an unreachable test fail it. Also the boundary
 * fixes in the selection's mention rule.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { checkSelectorFixtures, sectionOf } from './selector-fixtures.check.mjs';
import { selectTests } from './test-selection.mjs';

const SECTION = 'src/pages/organization/$organizationSlug';
const scratch = [];

afterEach(() => {
  for (const directory of scratch.splice(0))
    rmSync(directory, { recursive: true, force: true });
});

function repository(extra = {}) {
  const root = mkdtempSync(join(tmpdir(), 'selector-fixtures-'));
  scratch.push(root);
  const files = {
    'tests/utils/setup.ts': '',
    'src/pages/login/login.route.tsx': "import { LoginPage } from './LoginPage.tsx';\n",
    'src/pages/login/LoginPage.tsx': 'export const LoginPage = 1;\n',
    'src/pages/login/LoginPage.test.tsx':
      "import { LoginPage } from './LoginPage.tsx';\n",
    [`${SECTION}/contacts/contacts.route.tsx`]: "import './ContactsPage.tsx';\n",
    [`${SECTION}/contacts/ContactsPage.tsx`]: 'export const ContactsPage = 1;\n',
    [`${SECTION}/contacts/ContactsPage.test.tsx`]: "import './ContactsPage.tsx';\n",
    [`${SECTION}/orders/orders.route.tsx`]: "import './OrdersPage.tsx';\n",
    [`${SECTION}/orders/OrdersPage.tsx`]: 'export const OrdersPage = 1;\n',
    [`${SECTION}/orders/OrdersPage.test.tsx`]: "import './OrdersPage.tsx';\n",
    [`${SECTION}/orders/purchases/purchases.route.tsx`]:
      "import './PurchasesPage.tsx';\n",
    [`${SECTION}/orders/purchases/PurchasesPage.tsx`]:
      'export const OrdersPurchases = 1;\n',
    [`${SECTION}/orders/purchases/PurchasesPage.test.tsx`]:
      "import './PurchasesPage.tsx';\n",
    [`${SECTION}/billing/billing.route.tsx`]: "import './purchases/PurchasesPage.tsx';\n",
    [`${SECTION}/billing/purchases/purchases.route.tsx`]:
      "import './PurchasesPage.tsx';\n",
    [`${SECTION}/billing/purchases/PurchasesPage.tsx`]:
      'export const BillingPurchases = 1;\n',
    [`${SECTION}/billing/purchases/PurchasesPage.test.tsx`]:
      "import './PurchasesPage.tsx';\n",
    ...extra,
  };
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

describe('checkSelectorFixtures', () => {
  it('a clean page tree passes, one fixture per route island', () => {
    const result = checkSelectorFixtures(repository());
    expect(result.problems).toStrictEqual([]);
    expect(result.fixtures).toBe(6);
    expect(result.unreachable).toBe(0);
  });

  it('a page that imports another section fails it', () => {
    const root = repository({
      [`${SECTION}/orders/OrdersPage.test.tsx`]:
        "import './OrdersPage.tsx';\nimport '../contacts/ContactsPage.tsx';\n",
    });
    const { problems } = checkSelectorFixtures(root);
    expect(problems.length).toBe(1);
    expect(problems[0]).toMatch(
      /contacts .*another section, e\.g\. .*orders\/OrdersPage\.test\.tsx/,
    );
  });

  it('a recorded miss the selection still skips fails it', () => {
    const root = repository({
      'tooling/ci/selector-fixtures.json': JSON.stringify({
        fixtures: [
          {
            name: 'miss: login',
            changed: [`${SECTION}/orders/OrdersPage.tsx`],
            mustSelect: ['src/pages/login/LoginPage.test.tsx'],
          },
        ],
      }),
    });
    const { problems, fixtures } = checkSelectorFixtures(root);
    expect(fixtures).toBe(7);
    expect(problems[0]).toMatch(/miss: login: .* does not select 1 test/);
  });

  it('an unreachable test is counted and run by every source change', () => {
    const root = repository({
      'src/shared/css/runtime-paths.test.ts':
        'const file = join(import.meta.dirname, name);\nexpect(file).toBeTruthy();\n',
    });
    const result = checkSelectorFixtures(root);
    expect(result.unreachable).toBe(1);
    expect(result.problems).toStrictEqual([]);
    const selection = selectTests({
      changedFiles: ['src/pages/login/LoginPage.tsx'],
      repositoryRoot: root,
    });
    expect(
      selection.why['src/shared/css/runtime-paths.test.ts'].includes(
        'always run (no single change selects it)',
      ),
    ).toBeTruthy();
  });
});

describe('sections and mentions', () => {
  it('a section is a top-level page or an organization section', () => {
    expect(sectionOf('src/pages/login/forms/LoginForm/LoginForm.tsx')).toBe(
      'src/pages/login',
    );
    expect(sectionOf(`${SECTION}/orders/purchases/PurchasesPage.tsx`)).toBe(
      `${SECTION}/orders`,
    );
    expect(sectionOf(`${SECTION}/OrganizationLayout.tsx`)).toBe(SECTION);
  });

  it('a file name held twice, or inside a longer name, is no mention', () => {
    const root = repository({
      [`${SECTION}/contacts/NewContactsPage.test.tsx`]:
        "it('NewContactsPage.tsx renders');\n",
    });
    const ordersPurchases = selectTests({
      changedFiles: [`${SECTION}/orders/purchases/PurchasesPage.tsx`],
      repositoryRoot: root,
    });
    expect(
      ordersPurchases.why[`${SECTION}/billing/purchases/PurchasesPage.test.tsx`],
    ).toBe(undefined);
    const contacts = selectTests({
      changedFiles: [`${SECTION}/contacts/ContactsPage.tsx`],
      repositoryRoot: root,
    });
    const reasons = contacts.why[`${SECTION}/contacts/NewContactsPage.test.tsx`] ?? [];
    expect(
      !reasons.some((reason) => reason.startsWith('mentions')),
      reasons.join('; '),
    ).toBeTruthy();
  });
});
