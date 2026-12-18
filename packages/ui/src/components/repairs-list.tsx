import type { ReactNode } from 'react';
import type { Schema } from '@repo/api/types';
import { DataList, type Column } from './data-list';
import { StatusChip } from './status-chip';
import { formatDate, fullName, shorten } from '@repo/utils/format';

type Repair = {
  id: string;
  description: string;
  status: Schema<'MaintenanceRequest'>['status'];
  createdAt: string | Date | null;
  unit?: { label: string; complex: { name: string } };
  vendor?: { firstName: string; lastName: string } | null;
};

/** Repairs, with the columns that aren't already clear from the page */
export function RepairsList<T extends Repair>({
  repairs,
  show = [],
  ...rest
}: {
  repairs: T[] | undefined;
  show?: ('unit' | 'vendor')[];
  error?: Error | null;
  onRetry?: () => void;
  empty: ReactNode;
  paging?: Parameters<typeof DataList<T>>[0]['paging'];
}) {
  const unit: Column<T> = {
    header: 'Unit',
    cell: (r) => r.unit && `${r.unit.label}, ${r.unit.complex.name}`,
  };
  const vendor: Column<T> = {
    header: 'Vendor',
    cell: (r) => (r.vendor ? fullName(r.vendor) : 'Nobody yet'),
  };
  return (
    <DataList
      label="Repairs"
      rows={repairs}
      title={{
        header: 'Problem',
        cell: (r) => shorten(r.description, 70),
        to: (r) => `/dashboard/maintenance/${r.id}`,
      }}
      columns={[
        ...(show.includes('unit') ? [unit] : []),
        ...(show.includes('vendor') ? [vendor] : []),
        {
          header: 'Reported',
          cell: (r) => formatDate(r.createdAt),
          oneLine: true,
        },
        {
          header: 'Status',
          cell: (r) => (
            <StatusChip kind="maintenance" status={r.status ?? 'PENDING'} />
          ),
        },
      ]}
      {...rest}
    />
  );
}
