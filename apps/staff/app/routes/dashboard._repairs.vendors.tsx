import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Button } from '@mui/material';
import HandymanIcon from '@mui/icons-material/HandymanOutlined';
import { Link } from 'react-router';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import type { Paginated } from '@repo/types';
import { DataList } from '@repo/ui/components/data-list';
import { EmptyState } from '@repo/ui/components/states';
import { StatusChip } from '@repo/ui/components/status-chip';
import { fullName } from '@repo/utils/format';
import { SearchBox } from '~/components/search-box';
import { PAGE_SIZE, useListParams } from '~/components/use-list-params';

export default function VendorsPage() {
  const { search, setSearch, filter, page, setPage } = useListParams();
  const { data, error, refetch } = useQuery({
    queryKey: ['vendors', 'list', { filter, page }],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const result = await coreService.get<Paginated<Schema<'VendorView'>>>(
        '/vendors',
        { params: { page, limit: PAGE_SIZE, filter: filter || undefined } },
      );
      if (result.error) throw new Error(result.error);
      return result;
    },
  });

  return (
    <>
      <SearchBox
        label="Search by name, work or phone"
        value={search}
        onChange={setSearch}
      />
      <DataList
        label="Vendors"
        rows={data?.data}
        error={error}
        onRetry={() => void refetch()}
        title={{
          header: 'Name',
          cell: fullName,
          to: (v) => `/dashboard/vendors/${v.id}`,
        }}
        columns={[
          { header: 'Work', cell: (v) => v.specialty ?? 'Not added' },
          { header: 'Phone', cell: (v) => v.phone ?? 'Not added' },
          {
            header: 'Account',
            cell: (v) => (
              <StatusChip
                kind="account"
                status={v.hasAccount ? 'JOINED' : 'NOT_JOINED'}
              />
            ),
          },
        ]}
        empty={
          filter ? (
            <EmptyState title={`Nothing found for "${filter}"`}>
              Search one name at a time, or try the kind of work.
            </EmptyState>
          ) : (
            <EmptyState
              icon={<HandymanIcon />}
              title="No vendors yet"
              action={
                <Button
                  component={Link}
                  to="/dashboard/vendors/create"
                  variant="contained"
                >
                  Add your first vendor
                </Button>
              }
            >
              Vendors are the people who fix things for you, like plumbers and
              electricians.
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
