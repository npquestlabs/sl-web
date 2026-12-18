import { Button, Paper, Skeleton } from '@mui/material';
import { Link, useSearchParams } from 'react-router';
import { PageHeader } from '@repo/ui/components/page-header';
import { EmptyState, ErrorState } from '@repo/ui/components/states';
import { PaymentForm } from '~/components/payment-form';
import { useLeases } from '~/components/use-leases';

export default function RecordPaymentPage() {
  const [params] = useSearchParams();
  const { data, error, refetch } = useLeases();

  let body = <Skeleton variant="rounded" height={480} sx={{ maxWidth: 640 }} />;
  if (data?.some((l) => l.status !== 'DRAFT')) {
    body = (
      <PaymentForm leases={data} leaseId={params.get('lease') ?? undefined} />
    );
  } else if (data) {
    body = (
      <Paper variant="outlined">
        <EmptyState
          title="You need a signed lease first"
          action={
            <Button component={Link} to="/dashboard/leases" variant="contained">
              Go to leases
            </Button>
          }
        >
          A payment belongs to a lease, so we know what the tenant owes.
        </EmptyState>
      </Paper>
    );
  } else if (error) {
    body = (
      <Paper variant="outlined">
        <ErrorState
          title="We couldn't load your leases"
          message={error.message}
          onRetry={() => void refetch()}
        />
      </Paper>
    );
  }

  return (
    <>
      <PageHeader
        title="Record a payment"
        description="For money a tenant has already given you."
        back={{ to: '/dashboard/payments', label: 'Payments' }}
      />
      {body}
    </>
  );
}
