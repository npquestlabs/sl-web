import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import CheckCircleIcon from '@mui/icons-material/CheckCircleOutline';
import { coreService } from '@repo/api/coreService';
import type { Paginated } from '@repo/types';
import { PageHeader } from '@repo/ui/components/page-header';
import { EmptyState } from '@repo/ui/components/states';
import { JobsList, type Job } from '~/components/jobs-list';

const PAGE_SIZE = 10;

export default function FinishedPage() {
  const [page, setPage] = useState(1);
  const { data, error, refetch } = useQuery({
    queryKey: ['maintenance', 'assigned', 'closed', page],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const result = await coreService.get<Paginated<Job>>(
        '/maintenance/assigned',
        { params: { show: 'closed', page, limit: PAGE_SIZE } },
      );
      if (result.error) throw new Error(result.error);
      return result;
    },
  });
  return (
    <>
      <PageHeader
        title="Finished jobs"
        description="Jobs you did, and jobs that were cancelled."
      />
      <JobsList
        label="Finished jobs"
        jobs={data?.data}
        show={['finished', 'price', 'status']}
        error={error}
        onRetry={() => void refetch()}
        empty={
          <EmptyState icon={<CheckCircleIcon />} title="No finished jobs yet">
            Jobs you finish are kept here, with the price.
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
