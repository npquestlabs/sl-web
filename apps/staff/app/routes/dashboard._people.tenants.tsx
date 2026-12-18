import { useQuery } from '@tanstack/react-query';
import { Button } from '@mui/material';
import PeopleIcon from '@mui/icons-material/PeopleOutlined';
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

export default function TenantsPage() {
  const { search, setSearch, filter, page, setPage } = useListParams();
  const { data, error, refetch } = useQuery({
    queryKey: ['tenants', 'list', { filter, page }],
    queryFn: async () => {
      const result = await coreService.get<
        Paginated<Schema<'TenantViewOutput'>>
      >('/tenants', {
        params: { page, limit: PAGE_SIZE, filter: filter || undefined },
      });
      if (result.error) throw new Error(result.error);
      return result;
    },
  });

  return (
    <>
      <SearchBox
        label="Search by name, phone or email"
        value={search}
        onChange={setSearch}
      />
      <DataList
        label="Tenants"
        rows={data?.data}
        error={error}
        onRetry={() => void refetch()}
        title={{
          header: 'Name',
          cell: fullName,
          to: (t) => `/dashboard/tenants/${t.id}`,
        }}
        columns={[
          { header: 'Phone', cell: (t) => t.phone ?? 'Not added' },
          { header: 'Email', cell: (t) => t.email ?? 'Not added' },
          {
            header: 'Account',
            cell: (t) => (
              <StatusChip
                kind="account"
                status={t.hasAccount ? 'JOINED' : 'NOT_JOINED'}
              />
            ),
          },
        ]}
        empty={
          filter ? (
            <EmptyState title={`Nothing found for "${filter}"`}>
              Search one name at a time, or try the phone number.
            </EmptyState>
          ) : (
            <EmptyState
              icon={<PeopleIcon />}
              title="No tenants yet"
              action={
                <Button
                  component={Link}
                  to="/dashboard/tenants/create"
                  variant="contained"
                >
                  Add your first tenant
                </Button>
              }
            >
              Add the people who rent from you. After that you can prepare a
              lease for each of them.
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
