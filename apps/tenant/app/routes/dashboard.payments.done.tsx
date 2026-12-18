import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CircularProgress, Paper, Stack, Typography } from '@mui/material';
import { Navigate, useSearchParams } from 'react-router';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { PageHeader } from '@repo/ui/components/page-header';
import { ErrorState } from '@repo/ui/components/states';

/** Back from Paystack: ask what happened, then show that payment */
export default function PaymentDonePage() {
  const reference = useSearchParams()[0].get('reference') ?? '';
  const queryClient = useQueryClient();
  const { data, error, refetch } = useQuery({
    queryKey: ['payments', 'verify', reference],
    enabled: Boolean(reference),
    gcTime: 0,
    queryFn: async () => {
      const payment = await coreService.get<Schema<'Payment'>>(
        `/payments/verify/${encodeURIComponent(reference)}`,
      );
      if (payment.error) throw new Error(payment.error);
      // The next page shows this, without asking a second time
      queryClient.setQueryData(['payments', 'one', payment.id], {
        payment,
        checked: true,
      });
      void queryClient.invalidateQueries({ queryKey: ['leases'] });
      void queryClient.invalidateQueries({ queryKey: ['payments', 'list'] });
      return payment;
    },
  });
  if (!reference) return <Navigate to="/dashboard/payments" replace />;
  if (data) return <Navigate to={`/dashboard/payments/${data.id}`} replace />;
  return (
    <>
      <PageHeader
        title="Your payment"
        back={{ to: '/dashboard/payments', label: 'Payments' }}
      />
      <Paper variant="outlined">
        {error ? (
          <ErrorState
            title="We couldn't check your payment"
            message="Do not pay again yet. If you did pay, it will show here once we can check. Try again in a moment."
            onRetry={() => void refetch()}
          />
        ) : (
          <Stack spacing={2} role="status" sx={{ alignItems: 'center', py: 6 }}>
            <CircularProgress aria-hidden />
            <Typography>Checking your payment...</Typography>
          </Stack>
        )}
      </Paper>
    </>
  );
}
