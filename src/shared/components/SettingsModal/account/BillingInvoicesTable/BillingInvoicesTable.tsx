import { useTranslation } from 'react-i18next';

import type { BillingInvoice } from '@/shared/api/billing-contracts.ts';
import { isSafeExternalHttpsUrl } from '@/shared/auth/redirect-safety.ts';
import { QueryBoundary } from '@/shared/components/QueryBoundary/index.ts';
import {
  BillingEmpty,
  BillingSection,
} from '@/shared/components/SettingsModal/account/billing/BillingBits.tsx';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useBillingInvoices } from '@/shared/hooks/useBillingInvoices/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Check, Download, Receipt } from '@/shared/icons/index.ts';

const INVOICE_KEYS = SETTINGS_KEYS.panels.billing.invoices;

const STATUS_KEY: Record<BillingInvoice['status'], string> = {
  paid: INVOICE_KEYS.statusPaid,
  open: INVOICE_KEYS.statusOpen,
  void: INVOICE_KEYS.statusVoid,
  draft: INVOICE_KEYS.statusDraft,
  uncollectible: INVOICE_KEYS.statusUncollectible,
};

/** An invoice status's pill: paid green with its tick, owed in the danger tint, else muted. */
function statusClass(status: BillingInvoice['status']): string {
  if (status === 'paid') return 'bg-success-tint text-success-strong';
  if (status === 'open' || status === 'uncollectible') {
    return 'bg-destructive-tint text-destructive';
  }
  return 'bg-muted text-muted-foreground';
}

/** One invoice row: what it is, the day, its status, the total, View and the PDF. */
function InvoiceRow({ invoice }: { invoice: BillingInvoice }) {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatCurrency, formatDate } = useLocaleFormat();
  const desc = invoice.invoiceNumber
    ? t(INVOICE_KEYS.desc, { number: invoice.invoiceNumber })
    : t(INVOICE_KEYS.descFallback);
  return (
    <li
      className="flex flex-wrap items-center gap-x-4 gap-y-2 px-6 py-4 max-md:px-3 max-md:py-2"
      data-testid="billing-invoice-row"
    >
      <div className="min-w-0 flex-[1_1_13.75rem]">
        <p dir="auto" className="text-[0.9375rem] font-bold">
          {desc}
        </p>
        <p className="text-muted-foreground font-mono text-xs">
          {formatDate(invoice.createdAt, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </p>
      </div>
      <span
        data-slot="pill"
        className={`inline-flex items-center gap-1 rounded-full px-2 text-xs leading-5 font-bold ${statusClass(invoice.status)}`}
      >
        {invoice.status === 'paid' ? <Check aria-hidden className="size-3" /> : null}
        {t(STATUS_KEY[invoice.status])}
      </span>
      <span className="font-heading min-w-21 text-end text-[1.1875rem] font-extrabold tabular-nums">
        {formatCurrency(invoice.amountDue, invoice.currency)}
      </span>
      {isSafeExternalHttpsUrl(invoice.hostedInvoiceUrl) ? (
        <Button variant="outline" className="min-h-10 rounded-lg" asChild>
          <a
            href={invoice.hostedInvoiceUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="billing-invoice-view"
          >
            {t(INVOICE_KEYS.view)}
          </a>
        </Button>
      ) : null}
      {isSafeExternalHttpsUrl(invoice.invoicePdfUrl) ? (
        <Button variant="outline" size="icon" className="size-10 rounded-lg" asChild>
          <a
            href={invoice.invoicePdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={t(INVOICE_KEYS.downloadPdf)}
            aria-label={t(INVOICE_KEYS.downloadLabel, { desc })}
            data-testid="billing-invoice-pdf"
          >
            <Download aria-hidden className="size-4" />
          </a>
        </Button>
      ) : null}
    </li>
  );
}

/**
 * Invoices (md:settings-billing.md "Invoice row"): newest first, in one card, each with View and
 * a PDF button — or the dashed "No invoices yet. The Free plan never charges you." With no
 * subscription there is nothing to invoice, so the box shows without asking.
 */
export function BillingInvoicesTable({ enabled = true }: { enabled?: boolean }) {
  const { t } = useTranslation(SETTINGS_NS);
  const query = useBillingInvoices(enabled);
  const empty = (
    <BillingEmpty
      icon={<Receipt />}
      title={t(INVOICE_KEYS.empty)}
      testId="billing-invoices-empty"
    />
  );
  return (
    <BillingSection
      testId="billing-invoices-card"
      title={t(INVOICE_KEYS.title)}
      sub={t(INVOICE_KEYS.description)}
    >
      {enabled ? (
        <QueryBoundary
          query={query}
          errorMessage={t(INVOICE_KEYS.loadFailed)}
          title={t(INVOICE_KEYS.title)}
        >
          {(invoices) =>
            invoices.length > 0 ? (
              <ul
                data-slot="card"
                className="bg-card divide-y rounded-xl border"
                data-testid="billing-invoices-table"
              >
                {[...invoices]
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                  .map((invoice) => (
                    <InvoiceRow key={invoice.id} invoice={invoice} />
                  ))}
              </ul>
            ) : (
              empty
            )
          }
        </QueryBoundary>
      ) : (
        empty
      )}
    </BillingSection>
  );
}
