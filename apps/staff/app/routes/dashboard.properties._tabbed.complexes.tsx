import { useQuery } from '@tanstack/react-query';
import { Button } from '@mui/material';
import ApartmentIcon from '@mui/icons-material/ApartmentOutlined';
import { Link } from 'react-router';
import { coreService } from '@repo/api/coreService';
import type { Paginated } from '@repo/types';
import { DataList } from '@repo/ui/components/data-list';
import { EmptyState } from '@repo/ui/components/states';
import { SearchBox } from '~/components/search-box';
import { PAGE_SIZE, useListParams } from '~/components/use-list-params';
import type { ListedComplex } from '~/types';

export default function PropertiesPage() {
  const { search, setSearch, filter, page, setPage } = useListParams();
  const { data, error, refetch } = useQuery({
    queryKey: ['complexes', 'list', { filter, page }],
    queryFn: async () => {
      const result = await coreService.get<Paginated<ListedComplex>>(
        '/complexes',
        { params: { page, limit: PAGE_SIZE, filter: filter || undefined } },
      );
      if (result.error) throw new Error(result.error);
      return result;
    },
  });

  return (
    <>
      <SearchBox
        label="Search by name, address or city"
        value={search}
        onChange={setSearch}
      />
      <DataList
        label="Properties"
        rows={data?.data}
        error={error}
        onRetry={() => void refetch()}
        title={{
          header: 'Property',
          cell: (p) => p.name,
          to: (p) => `/dashboard/properties/complexes/${p.id}`,
        }}
        columns={[
          { header: 'Address', cell: (p) => p.address ?? 'Not added' },
          { header: 'City', cell: (p) => p.cityName },
          { header: 'Units', cell: (p) => p._count.units, align: 'right' },
        ]}
        empty={
          filter ? (
            <EmptyState title={`Nothing found for "${filter}"`}>
              Check the spelling, or try a shorter word.
            </EmptyState>
          ) : (
            <EmptyState
              icon={<ApartmentIcon />}
              title="No properties yet"
              action={
                <Button
                  component={Link}
                  to="/dashboard/properties/complexes/create"
                  variant="contained"
                >
                  Add your first property
                </Button>
              }
            >
              A property is a building or compound you rent out.
            </EmptyState>
          )
        }
        paging={
          data && {
            page,
            pageSize: PAGE_SIZE,
            total: data.meta.total,
            onChange: setPage,
          }
        }
      />
    </>
  );
}
