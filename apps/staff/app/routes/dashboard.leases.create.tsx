import { useQuery } from '@tanstack/react-query';
import { Paper, Skeleton } from '@mui/material';
import { useSearchParams } from 'react-router';
import { coreService } from '@repo/api/coreService';
import { PageHeader } from '@repo/ui/components/page-header';
import { ErrorState } from '@repo/ui/components/states';
import {
  LeaseForm,
  type TenantChoice,
  type UnitChoice,
} from '~/components/lease-form';

async function load<T extends object>(path: string, id: string | null) {
  if (!id) return null;
  const result = await coreService.get<T>(`${path}/${id}`);
  if (result.error) throw new Error(result.error);
  return result;
}

export default function NewLeasePage() {
  const [params] = useSearchParams();
  const unitId = params.get('unit');
  const tenantId = params.get('tenant');
  // Came from a unit or a tenant: that part is already filled in
  const { data, error, refetch } = useQuery({
    queryKey: ['leases', 'new', unitId, tenantId],
    queryFn: async () => {
      const [unit, tenant] = await Promise.all([
        load<UnitChoice>('/units', unitId),
        load<TenantChoice>('/tenants', tenantId),
      ]);
      return { unit, tenant };
    },
  });

  let body = <Skeleton variant="rounded" height={480} sx={{ maxWidth: 640 }} />;
  if (data) body = <LeaseForm {...data} />;
  else if (error) {
    body = (
      <Paper variant="outlined">
        <ErrorState
          title="We couldn't start this lease"
          message={error.message}
          onRetry={() => void refetch()}
        />
      </Paper>
    );
  }

  return (
    <>
      <PageHeader
        title="New lease"
        description="Nothing is final yet. You can check and change it before anybody signs."
        back={{ to: '/dashboard/leases', label: 'Leases' }}
      />
      {body}
    </>
  );
}
