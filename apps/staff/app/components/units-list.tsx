import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link as MuiLink } from '@mui/material';
import { Link } from 'react-router';
import { coreService } from '@repo/api/coreService';
import type { Paginated } from '@repo/types';
import { DataList, type Column } from '@repo/ui/components/data-list';
import { StatusChip } from '@repo/ui/components/status-chip';
import { formatMoney, sentenceCase } from '@repo/utils/format';
import type { ListedUnit } from '~/types';
import { PAGE_SIZE } from './use-list-params';

/** Units, of one property or of all of them */
export function UnitsList({
  complexId,
  filter,
  page,
  onPage,
  empty,
}: {
  complexId?: string;
  filter?: string;
  page: number;
  onPage: (page: number) => void;
  empty: ReactNode;
}) {
  const { data, error, refetch } = useQuery({
    queryKey: ['units', 'list', { complexId, filter, page }],
    queryFn: async () => {
      const result = await coreService.get<Paginated<ListedUnit>>('/units', {
        params: {
          page,
          limit: PAGE_SIZE,
          filter: filter || undefined,
          complexId,
        },
      });
      if (result.error) throw new Error(result.error);
      return result;
    },
  });

  const property: Column<ListedUnit> = {
    header: 'Property',
    cell: (u) => (
      <MuiLink
        component={Link}
        to={`/dashboard/properties/complexes/${u.complex.id}`}
        color="inherit"
        // Above the row's own link
        sx={{ position: 'relative', zIndex: 1, fontWeight: 400 }}
      >
        {u.complex.name}
      </MuiLink>
    ),
  };

  return (
    <DataList
      label="Units"
      rows={data?.data}
      error={error}
      onRetry={() => void refetch()}
      empty={empty}
      title={{
        header: 'Unit',
        cell: (u) => u.label || 'No name',
        to: (u) => `/dashboard/properties/units/${u.id}`,
      }}
      columns={[
        ...(complexId ? [] : [property]),
        { header: 'Type', cell: (u) => (u.type ? sentenceCase(u.type) : '') },
        {
          header: 'Rent',
          cell: (u) => formatMoney(u.rentAmount, u.rentCurrency),
        },
        {
          header: 'Status',
          cell: (u) => (
            <StatusChip kind="lease" status={u.leaseStatus ?? 'VACANT'} />
          ),
        },
      ]}
      paging={
        data && {
          page,
          pageSize: PAGE_SIZE,
          total: data.meta.total,
          onChange: onPage,
        }
      }
    />
  );
}
