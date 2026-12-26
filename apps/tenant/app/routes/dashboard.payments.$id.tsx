import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Link as MuiLink, Paper, Skeleton } from '@mui/material';
import { Link, useParams } from 'react-router';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { DownloadButton } from '@repo/ui/components/download-button';
import { NextStep } from '@repo/ui/components/next-step';
import { PageHeader } from '@repo/ui/components/page-header';
import { Facts, Section } from '@repo/ui/components/section';
import { ErrorState } from '@repo/ui/components/states';
import { StatusChip } from '@repo/ui/components/status-chip';
import {
  formatDate,
  formatMoney,
  PAYMENT_METHODS,
  PAYMENT_TYPES,
} from '@repo/utils/format';
import { place } from '~/components/my-leases';

type Payment = Schema<'Payment'>;
type Loaded = { payment: Payment; checked: boolean };

/** Money may still arrive for these, so it is worth asking Paystack again */
const open = (p: Payment) =>
  p.paymentStatus === 'PENDING' ||
  (p.paymentStatus === 'FAILED' && p.failureReason === 'EXPIRED');

async function load(id: string): Promise<Loaded> {
  const payment = await coreService.get<Payment>(`/payments/${id}`);
  if (payment.error) throw new Error(payment.error);
  if (!open(payment) || !payment.transactionRef) {
    return { payment, checked: true };
  }
  const now = await coreService
    .get<Payment>(
      `/payments/verify/${encodeURIComponent(payment.transactionRef)}`,
    )
    .catch(() => undefined); // offline: show what we know
  return now && !now.error
    ? { payment: now, checked: true }
    : { payment, checked: false };
}

export default function PaymentPage() {
  const { id = '' } = useParams();
  const queryClient = useQueryClient();
  const key = ['payments', 'one', id];
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const result = await load(id);
      // It may just have been settled: what is owed is different then
      void queryClient.invalidateQueries({ queryKey: ['leases'] });
      void queryClient.invalidateQueries({ queryKey: ['payments', 'list'] });
      return result;
    },
  });

  if (!data) {
    return error ? (
      <Paper variant="outlined">
        <ErrorState
          title="We couldn't open this payment"
          message={error.message}
          onRetry={() => void refetch()}
        />
      </Paper>
    ) : (
      <Skeleton variant="rounded" height={320} />
    );
  }

  const { payment, checked } = data;
  const { lease } = payment;
  const money = (n: string | number) => formatMoney(n, payment.currency);
  const received = payment.paymentStatus === 'COMPLETED';
  const unsettled = open(payment);
  const fee = Number(payment.tenantFee ?? 0);
  const payAgain = (
    <Button
      component={Link}
      to={`/dashboard/payments/pay?lease=${lease.id}`}
      variant={unsettled ? 'outlined' : 'contained'}
    >
      Pay again
    </Button>
  );

  return (
    <>
      <PageHeader
        title={`${PAYMENT_TYPES[payment.type]}, ${money(payment.amount)}`}
        description={
          <StatusChip
            kind="payment"
            status={payment.paymentStatus ?? 'PENDING'}
          />
        }
        back={{ to: '/dashboard/payments', label: 'Payments' }}
        action={
          received && (
            <DownloadButton
              path={`/payments/${payment.id}/receipt`}
              fileName={`receipt-${(payment.paidAt ?? '').slice(0, 10)}.pdf`}
              label="Receipt (PDF)"
            />
          )
        }
      />

      {received && (
        <Alert severity="success" sx={{ mb: 4 }}>
          {`Your payment of ${money(payment.amount)} was received.`}
        </Alert>
      )}
      {unsettled && (
        <NextStep
          title="We have not received this payment"
          text={
            checked
              ? 'If you did not finish paying, you can pay again. If money left your account, do not pay again: wait a few minutes, then check here.'
              : 'We could not check it just now. Do not pay again until you have checked it here.'
          }
          actions={
            <>
              <Button
                variant="contained"
                loading={isFetching}
                onClick={() => void refetch()}
              >
                Check now
              </Button>
              {checked && payAgain}
            </>
          }
        />
      )}
      {payment.paymentStatus === 'FAILED' && !unsettled && (
        <NextStep
          title="This payment did not go through"
          text={
            payment.failureReason === 'AMOUNT_MISMATCH'
              ? 'The amount that arrived was not the amount we asked for. Speak to your landlord, and give them the reference below.'
              : 'It does not count towards your rent. Check that you have enough money in your account, then try again.'
          }
          actions={payment.failureReason !== 'AMOUNT_MISMATCH' && payAgain}
        />
      )}
      {payment.paymentStatus === 'CANCELED' && (
        <Alert severity="info" sx={{ mb: 4 }}>
          {`Your landlord cancelled this payment on ${formatDate(payment.canceledAt)}. It does not count towards your rent. Their reason: ${payment.cancelReason}`}
        </Alert>
      )}

      <Section title="Details">
        <Facts
          items={[
            {
              label: 'Home',
              value: (
                <MuiLink component={Link} to={`/dashboard/leases/${lease.id}`}>
                  {place(lease)}
                </MuiLink>
              ),
            },
            {
              label: payment.paidAt ? 'Paid on' : 'Started on',
              value: formatDate(payment.paidAt ?? payment.createdAt),
            },
            ...(payment.method
              ? [{ label: 'Paid by', value: PAYMENT_METHODS[payment.method] }]
              : []),
            ...(fee
              ? [
                  { label: 'Payment service fee', value: money(fee) },
                  {
                    label: received ? 'You paid in total' : 'Total',
                    // In pesewas, so the sum is exact
                    value: money(
                      Math.round((Number(payment.amount) + fee) * 100) / 100,
                    ),
                  },
                ]
              : []),
            ...(payment.transactionRef
              ? [{ label: 'Reference', value: payment.transactionRef }]
              : []),
          ]}
        />
      </Section>
    </>
  );
}
