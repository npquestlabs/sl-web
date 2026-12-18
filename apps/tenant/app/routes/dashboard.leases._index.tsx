import { Skeleton } from '@mui/material';
import { Navigate } from 'react-router';
import { DataList } from '@repo/ui/components/data-list';
import { PageHeader } from '@repo/ui/components/page-header';
import { EmptyState } from '@repo/ui/components/states';
import { StatusChip } from '@repo/ui/components/status-chip';
import { formatDate, formatMoney } from '@repo/utils/format';
import { owes, place, useMyLeases } from '~/components/my-leases';

export default function LeasesPage() {
  const { data, error, refetch } = useMyLeases();
  // Most people have just one: take them straight to it
  if (data?.length === 1) {
    return <Navigate to={`/dashboard/leases/${data[0]!.id}`} replace />;
  }
  if (!data && !error) return <Skeleton variant="rounded" height={320} />;
  return (
    <>
      <PageHeader
        title="Your leases"
        description="Open one to see what you agreed and what you paid."
      />
      <DataList
        label="Your leases"
        rows={data}
        title={{
          header: 'Home',
          cell: place,
          to: (l) => `/dashboard/leases/${l.id}`,
        }}
        columns={[
          {
            header: 'From',
            cell: (l) => formatDate(l.startedAt),
            oneLine: true,
          },
          {
            header: 'To',
            cell: (l) => formatDate(l.terminatedAt ?? l.endsAt),
            oneLine: true,
          },
          {
            header: 'Owed now',
            cell: (l) =>
              owes(l) ? formatMoney(l.rent.dueNow, l.rent.currency) : 'Nothing',
            oneLine: true,
          },
          {
            header: 'Status',
            cell: (l) => (
              <StatusChip
                kind="lease"
                // Tenants only see a draft once it was sent to them to sign
                status={
                  l.status === 'DRAFT' ? 'PENDING' : (l.status ?? 'ACTIVE')
                }
              />
            ),
          },
        ]}
        error={error}
        onRetry={() => void refetch()}
        empty={
          <EmptyState title="No lease yet">
            When your landlord sends you a lease, you will see it here.
          </EmptyState>
        }
      />
    </>
  );
}
