import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Button } from '@mui/material';
import BuildIcon from '@mui/icons-material/BuildOutlined';
import { Link } from 'react-router';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import type { Paginated } from '@repo/types';
import { PageHeader } from '@repo/ui/components/page-header';
import { RepairsList } from '@repo/ui/components/repairs-list';
import { EmptyState } from '@repo/ui/components/states';

const PAGE_SIZE = 10;

export default function RepairsPage() {
  const [page, setPage] = useState(1);
  const { data, error, refetch } = useQuery({
    queryKey: ['maintenance', 'mine', 'list', page],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const result = await coreService.get<Paginated<Schema<'MyReport'>>>(
        '/maintenance/mine',
        { params: { page, limit: PAGE_SIZE } },
      );
      if (result.error) throw new Error(result.error);
      return result;
    },
  });
  return (
    <>
      <PageHeader
        title="Repairs"
        description="Problems you reported, and how they are going."
        action={
          <Button
            component={Link}
            to="/dashboard/maintenance/create"
            variant="contained"
          >
            Report a problem
          </Button>
        }
      />
      <RepairsList
        show={['unit']}
        repairs={data?.data}
        error={error}
        onRetry={() => void refetch()}
        empty={
          <EmptyState
            icon={<BuildIcon />}
            title="You have not reported anything"
          >
            If something breaks at home, report it and your landlord will know.
          </EmptyState>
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
