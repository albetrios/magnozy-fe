import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

const INVOICE = {
  id: 'in_1',
  invoiceNumber: 'INV-1',
  status: 'paid' as const,
  amountDue: 1200,
  amountPaid: 1200,
  currency: 'usd',
  createdAt: '2026-01-01T00:00:00.000Z',
  dueDate: '2026-02-01T00:00:00.000Z',
  hostedInvoiceUrl: 'https://stripe.test/in_1' as string | null,
  invoicePdfUrl: null as string | null,
};

const { useBillingInvoices } = vi.hoisted(() => ({ useBillingInvoices: vi.fn() }));
vi.mock('@/shared/hooks/useBillingInvoices/index.ts', () => ({ useBillingInvoices }));

function answer(data: unknown) {
  useBillingInvoices.mockReturnValue({
    data,
    isPending: false,
    isLoading: false,
    isError: false,
    status: 'success',
    fetchStatus: 'idle',
  });
}

beforeEach(() => {
  answer([INVOICE]);
});

import { BillingInvoicesTable } from './BillingInvoicesTable.tsx';

function renderTable(enabled = true) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return render(
    <QueryClientProvider client={client}>
      <BillingInvoicesTable enabled={enabled} />
    </QueryClientProvider>,
  );
}

describe('BillingInvoicesTable', () => {
  it('has no accessibility violations', async () => {
    const { container } = renderTable();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('reads what the invoice is, the day, Paid with its tick, and the total', () => {
    renderTable();
    const row = screen.getByTestId('billing-invoice-row');
    expect(row).toHaveTextContent('Invoice INV-1');
    expect(row).toHaveTextContent(/Jan.*2026|2026.*Jan/);
    expect(row).toHaveTextContent('Paid');
    expect(row).toHaveTextContent('$12.00');
  });

  it('opens the hosted invoice in a new tab, without handing it the opener', () => {
    renderTable();
    const view = screen.getByTestId('billing-invoice-view');
    expect(view).toHaveTextContent('View');
    expect(view).toHaveAttribute('href', 'https://stripe.test/in_1');
    expect(view).toHaveAttribute('target', '_blank');
    expect(view).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.queryByTestId('billing-invoice-pdf')).not.toBeInTheDocument();
  });

  it('offers the PDF as an icon button named for its invoice', () => {
    answer([{ ...INVOICE, invoicePdfUrl: 'https://stripe.test/in_1.pdf' }]);
    renderTable();
    expect(screen.getByTestId('billing-invoice-pdf')).toHaveAccessibleName(
      'Download PDF for Invoice INV-1',
    );
  });

  it('renders no link whose URL is not https', () => {
    answer([
      {
        ...INVOICE,
        hostedInvoiceUrl: 'javascript:alert(1)',
        invoicePdfUrl: 'data:text/html,x',
      },
    ]);
    renderTable();
    expect(screen.getByTestId('billing-invoice-row')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('lists the newest first', () => {
    answer([
      INVOICE,
      {
        ...INVOICE,
        id: 'in_2',
        invoiceNumber: 'INV-2',
        createdAt: '2026-03-01T00:00:00.000Z',
      },
    ]);
    renderTable();
    const rows = screen.getAllByTestId('billing-invoice-row');
    expect(rows[0]).toHaveTextContent('INV-2');
  });

  it('shows the dashed empty box when there are no invoices, or nothing to invoice', () => {
    answer([]);
    const { unmount } = renderTable();
    expect(screen.getByTestId('billing-invoices-empty')).toHaveTextContent(
      'No invoices yet. The Free plan never charges you.',
    );
    unmount();
    renderTable(false);
    expect(screen.getByTestId('billing-invoices-empty')).toBeInTheDocument();
  });
});
