import type { ReactNode } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Box } from '@mui/material';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import type { Paginated } from '@repo/types';
import { DataList, type Column } from '@repo/ui/components/data-list';
import { DownloadButton } from '@repo/ui/components/download-button';
import {
  formatDate,
  formatMoney,
  fullName,
  PAYMENT_METHODS,
  PAYMENT_TYPES,
} from '@repo/utils/format';

type Payment = Schema<'Payment'>;

// An online payment that isn't finished has no paid date yet
const day = (p: Payment) => formatDate(p.paidAt ?? p.createdAt);

const open = (p: Payment) => `/dashboard/payments/${p.id}`;

/** Payments, named by the tenant, or by the date on a lease's own page */
export function PaymentsList({
  named,
  filter,
  page,
  pageSize,
  setPage,
  empty,
}: {
  named: 'tenant' | 'date';
  filter: { leaseId?: string; status?: string };
  page: number;
  pageSize: number;
  setPage: (page: number) => void;
  empty: ReactNode;
}) {
  const { data, error, refetch } = useQuery({
    queryKey: ['payments', filter, page, pageSize],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const result = await coreService.get<Paginated<Payment>>('/payments', {
        params: { ...filter, page, limit: pageSize },
      });
      if (result.error) throw new Error(result.error);
      return result;
    },
  });

  const forTenant: Column<Payment>[] = [
    {
      header: 'Unit',
      cell: (p) => `${p.lease.unit.label}, ${p.lease.unit.complex.name}`,
    },
    { header: 'Date', cell: day, oneLine: true },
  ];

  return (
    <DataList
      label="Payments"
      rows={data?.data}
      title={
        named === 'tenant'
          ? {
              header: 'Tenant',
              cell: (p) => fullName(p.lease.tenant),
              to: open,
            }
          : { header: 'Date', cell: day, to: open }
      }
      columns={[
        ...(named === 'tenant' ? forTenant : []),
        { header: 'For', cell: (p) => PAYMENT_TYPES[p.type] },
        {
          header: 'Paid by',
          cell: (p) => (p.method ? PAYMENT_METHODS[p.method] : 'Not known'),
        },
        {
          header: 'Amount',
          cell: (p) => formatMoney(p.amount, p.currency),
          oneLine: true,
        },
        {
          header: 'Receipt',
          cell: (p) =>
            p.paymentStatus === 'COMPLETED' ? (
              // Above the link that covers the whole row
              <Box sx={{ position: 'relative', zIndex: 1 }}>
                <DownloadButton
                  path={`/payments/${p.id}/receipt`}
                  fileName={`receipt-${(p.paidAt ?? '').slice(0, 10)}.pdf`}
                  label="Receipt"
                  describe={`Receipt for ${fullName(p.lease.tenant)}, ${day(p)}`}
                />
              </Box>
            ) : (
              'None'
            ),
        },
      ]}
      error={error}
      onRetry={() => void refetch()}
      empty={empty}
      paging={
        data && { page, pageSize, total: data.meta.total, onChange: setPage }
      }
    />
  );
}
