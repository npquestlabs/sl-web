import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { MenuItem, Stack, TextField } from '@mui/material';
import BuildIcon from '@mui/icons-material/BuildOutlined';
import { useSearchParams } from 'react-router';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import type { Paginated } from '@repo/types';
import { EmptyState } from '@repo/ui/components/states';
import { RepairsList } from '@repo/ui/components/repairs-list';
import { SearchBox } from '~/components/search-box';
import { PAGE_SIZE, useListParams } from '~/components/use-list-params';

const SHOW = {
  open: 'Not fixed yet',
  completed: 'Fixed',
  canceled: 'Cancelled',
} as const;

export default function RepairsPage() {
  const { search, setSearch, filter, page, setPage } = useListParams();
  const [params, setParams] = useSearchParams();
  const asked = params.get('show') ?? 'open';
  const show = asked in SHOW ? asked : 'open';

  const { data, error, refetch } = useQuery({
    queryKey: ['maintenance', 'list', { filter, show, page }],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const result = await coreService.get<
        Paginated<Schema<'MaintenanceListItem'>>
      >('/maintenance', {
        params: { page, limit: PAGE_SIZE, show, filter: filter || undefined },
      });
      if (result.error) throw new Error(result.error);
      return result;
    },
  });

  let empty = <EmptyState title="There are none" />;
  if (filter) {
    empty = (
      <EmptyState title={`Nothing found for "${filter}"`}>
        Try another word, or look under Fixed.
      </EmptyState>
    );
  } else if (show === 'open') {
    empty = (
      <EmptyState icon={<BuildIcon />} title="Nothing needs fixing">
        When a tenant reports a problem, you will see it here.
      </EmptyState>
    );
  }

  return (
    <>
      <Stack direction={{ sm: 'row' }} sx={{ columnGap: 2 }}>
        <SearchBox
          label="Search by problem, unit or vendor"
          value={search}
          onChange={setSearch}
        />
        <TextField
          select
          size="small"
          label="Show"
          value={show}
          onChange={(e) =>
            setParams((p) => {
              p.set('show', e.target.value);
              p.delete('page');
              return p;
            })
          }
          sx={{ maxWidth: { sm: 220 }, mb: 2 }}
        >
          {Object.entries(SHOW).map(([value, label]) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <RepairsList
        show={['unit', 'vendor']}
        repairs={data?.data}
        error={error}
        onRetry={() => void refetch()}
        empty={empty}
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
