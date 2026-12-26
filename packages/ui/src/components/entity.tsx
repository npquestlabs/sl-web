import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Paper, Skeleton, Stack } from '@mui/material';
import { useParams } from 'react-router';
import { coreService } from '@repo/api/coreService';
import { ErrorState } from './states';

/** Loads the one thing a page is about, by the id in the address */
export function Entity<T extends object>({
  path,
  missing,
  children,
}: {
  path:
    | '/complexes'
    | '/units'
    | '/tenants'
    | '/leases'
    | '/payments'
    | '/maintenance'
    | '/maintenance/mine'
    | '/maintenance/assigned'
    | '/vendors';
  missing: string;
  children: (entity: T) => ReactNode;
}) {
  const { id } = useParams();
  const { data, error, refetch } = useQuery({
    queryKey: [...path.slice(1).split('/'), 'one', id],
    queryFn: async () => {
      const result = await coreService.get<T>(`${path}/${id}`);
      if (result.error) throw new Error(result.error);
      return result;
    },
  });
  if (data) return children(data);
  if (error) {
    return (
      <Paper variant="outlined">
        <ErrorState
          title={missing}
          message={error.message}
          onRetry={() => void refetch()}
        />
      </Paper>
    );
  }
  return (
    <Stack spacing={2} aria-busy>
      <Skeleton width="40%" height={48} />
      <Skeleton variant="rounded" height={160} />
      <Skeleton variant="rounded" height={160} />
    </Stack>
  );
}
