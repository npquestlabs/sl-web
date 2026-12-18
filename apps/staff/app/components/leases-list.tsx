import type { ReactNode } from 'react';
import type { Schema } from '@repo/api/types';
import { DataList, type Column } from '@repo/ui/components/data-list';
import { StatusChip } from '@repo/ui/components/status-chip';
import {
  formatDate,
  formatMoney,
  fullName,
  RENT_PERIODS,
} from '@repo/utils/format';

type Lease = Schema<'LeaseOutput'> & {
  unit: { label: string; complex?: { name: string } };
  tenant?: { firstName: string; lastName: string };
};

/** Leases, named by the tenant, or by the unit on a tenant's own page */
export function LeasesList<T extends Lease>({
  leases,
  named,
  ...rest
}: {
  leases: T[] | undefined;
  named: 'tenant' | 'unit';
  error?: Error | null;
  onRetry?: () => void;
  empty: ReactNode;
  paging?: Parameters<typeof DataList<T>>[0]['paging'];
}) {
  const unit = (l: T) =>
    [l.unit.label, l.unit.complex?.name].filter(Boolean).join(', ');
  const unitColumn: Column<T> = { header: 'Unit', cell: unit };

  return (
    <DataList
      label="Leases"
      rows={leases}
      title={{
        header: named === 'tenant' ? 'Tenant' : 'Unit',
        cell: (l) =>
          named === 'tenant' && l.tenant ? fullName(l.tenant) : unit(l),
        to: (l) => `/dashboard/leases/${l.id}`,
      }}
      columns={[
        ...(named === 'tenant' ? [unitColumn] : []),
        {
          header: 'Rent',
          cell: (l) =>
            `${formatMoney(l.rentAmount, l.rentCurrency)} every ${RENT_PERIODS[l.rentFrequency].name}`,
        },
        { header: 'Ends', cell: (l) => formatDate(l.endsAt) },
        {
          header: 'Status',
          cell: (l) => (
            <StatusChip kind="lease" status={l.status ?? 'ACTIVE'} />
          ),
        },
      ]}
      {...rest}
    />
  );
}
