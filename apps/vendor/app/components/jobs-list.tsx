import type { ReactNode } from 'react';
import type { Schema } from '@repo/api/types';
import { DataList, type Column } from '@repo/ui/components/data-list';
import { StatusChip } from '@repo/ui/components/status-chip';
import {
  formatDate,
  formatDateTime,
  formatMoney,
  shorten,
} from '@repo/utils/format';

export type Job = Schema<'VendorJob'>;

/** "Flat 1, Adom Court, Accra" */
export const where = (j: Job) =>
  [j.unit.label, j.complex.name, j.complex.cityName].join(', ');

const COLUMNS = {
  reported: {
    header: 'Reported',
    cell: (j) => formatDate(j.createdAt),
    oneLine: true,
  },
  visit: {
    header: 'Visit',
    cell: (j) => (j.scheduledFor ? formatDateTime(j.scheduledFor) : 'Not set'),
    oneLine: true,
  },
  price: {
    header: 'Price',
    cell: (j) => (j.cost ? formatMoney(j.cost, j.costCurrency) : 'Not set'),
    oneLine: true,
  },
  finished: {
    header: 'Finished',
    cell: (j) => (j.completedAt ? formatDate(j.completedAt) : 'Not done'),
    oneLine: true,
  },
  status: {
    header: 'Status',
    cell: (j) => <StatusChip kind="job" status={j.status ?? 'PENDING'} />,
  },
} satisfies Record<string, Column<Job>>;

export function JobsList({
  label,
  jobs,
  show,
  ...rest
}: {
  label: string;
  jobs: Job[] | undefined;
  show: (keyof typeof COLUMNS)[];
  error?: Error | null;
  onRetry?: () => void;
  empty: ReactNode;
  paging?: Parameters<typeof DataList<Job>>[0]['paging'];
}) {
  return (
    <DataList<Job>
      label={label}
      rows={jobs}
      title={{
        header: 'Problem',
        cell: (j) => shorten(j.description, 70),
        to: (j) => `/dashboard/jobs/${j.id}`,
      }}
      columns={[
        { header: 'Where', cell: where },
        ...show.map((name) => COLUMNS[name]),
      ]}
      {...rest}
    />
  );
}
