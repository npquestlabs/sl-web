import { useState, type ReactNode } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import type { Paginated } from '@repo/types';
import { DataList, type Column } from '@repo/ui/components/data-list';
import { StatusChip } from '@repo/ui/components/status-chip';
import { formatDate, formatMoney, PAYMENT_TYPES } from '@repo/utils/format';
import { place } from './my-leases';

type Payment = Schema<'Payment'>;

/** What I paid, newest first: on one lease, or on all of them */
export function PaymentsList({
  leaseId,
  pageSize = 10,
  empty,
}: {
  leaseId?: string;
  pageSize?: number;
  empty: ReactNode;
}) {
  const [page, setPage] = useState(1);
  const { data, error, refetch } = useQuery({
    queryKey: ['payments', 'list', { leaseId, page, pageSize }],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const result = await coreService.get<Paginated<Payment>>('/payments', {
        params: { mine: true, leaseId, page, limit: pageSize },
      });
      if (result.error) throw new Error(result.error);
      return result;
    },
  });
  const home: Column<Payment> = {
    header: 'Home',
    cell: (p) => place(p.lease),
  };
  return (
    <DataList
      label="Payments"
      rows={data?.data}
      title={{
        header: 'Date',
        // One that isn't finished has no paid date yet
        cell: (p) => formatDate(p.paidAt ?? p.createdAt),
        to: (p) => `/dashboard/payments/${p.id}`,
      }}
      columns={[
        ...(leaseId ? [] : [home]),
        { header: 'For', cell: (p) => PAYMENT_TYPES[p.type] },
        {
          header: 'Amount',
          cell: (p) => formatMoney(p.amount, p.currency),
          oneLine: true,
        },
        {
          header: 'Status',
          cell: (p) => (
            <StatusChip kind="payment" status={p.paymentStatus ?? 'PENDING'} />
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
