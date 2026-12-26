import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Link as MuiLink,
  TextField,
  Typography,
} from '@mui/material';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { ActionDialog } from '@repo/ui/components/action-dialog';
import { DownloadButton } from '@repo/ui/components/download-button';
import { PageHeader } from '@repo/ui/components/page-header';
import { Facts, Section } from '@repo/ui/components/section';
import { StatusChip } from '@repo/ui/components/status-chip';
import {
  formatDate,
  formatMoney,
  fullName,
  PAYMENT_METHODS,
  PAYMENT_TYPES,
} from '@repo/utils/format';
import { Entity } from '@repo/ui/components/entity';

type Payment = Schema<'Payment'>;

/** The backend starts the number of every online payment like this */
const paidOnline = (p: Payment) => p.transactionRef?.startsWith('sl_');

export default function PaymentPage() {
  return (
    <Entity<Payment> path="/payments" missing="We couldn't open this payment">
      {(payment) => <PaymentView key={payment.id} payment={payment} />}
    </Entity>
  );
}

function PaymentView({ payment }: { payment: Payment }) {
  const [cancelling, setCancelling] = useState(false);
  const { lease } = payment;
  const amount = formatMoney(payment.amount, payment.currency);
  const received = payment.paymentStatus === 'COMPLETED';

  return (
    <>
      <PageHeader
        title={`${amount} from ${fullName(lease.tenant)}`}
        description={
          <StatusChip
            kind="payment"
            status={payment.paymentStatus ?? 'PENDING'}
          />
        }
        back={{ to: '/dashboard/payments/received', label: 'Payments' }}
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

      {payment.paymentStatus === 'CANCELED' && (
        <Alert
          severity="info"
          sx={{ mb: 4 }}
          action={
            <Button
              component={Link}
              to={`/dashboard/payments/record?lease=${lease.id}`}
              color="inherit"
            >
              Record it again
            </Button>
          }
        >
          {`Cancelled on ${formatDate(payment.canceledAt)}. It does not count towards rent. Reason: ${payment.cancelReason}`}
        </Alert>
      )}

      <Section title="Details">
        <Facts
          items={[
            {
              label: 'Lease',
              value: (
                <MuiLink component={Link} to={`/dashboard/leases/${lease.id}`}>
                  {lease.unit.label}, {lease.unit.complex.name}
                </MuiLink>
              ),
            },
            { label: 'For', value: PAYMENT_TYPES[payment.type] },
            {
              label: 'Paid by',
              value: payment.method && PAYMENT_METHODS[payment.method],
            },
            {
              label: 'Date',
              value: formatDate(payment.paidAt ?? payment.createdAt),
            },
            ...(payment.transactionRef
              ? [{ label: 'Reference', value: payment.transactionRef }]
              : []),
          ]}
        />
      </Section>

      {received && !paidOnline(payment) && (
        <Section title="Recorded by mistake?">
          <Button
            variant="outlined"
            color="error"
            onClick={() => setCancelling(true)}
          >
            Cancel this payment
          </Button>
        </Section>
      )}
      {cancelling && (
        <CancelDialog
          payment={payment}
          amount={amount}
          onClose={() => setCancelling(false)}
        />
      )}
    </>
  );
}

function CancelDialog({
  payment,
  amount,
  onClose,
}: {
  payment: Payment;
  amount: string;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [reason, setReason] = useState('');
  const tenant = payment.lease.tenant.firstName;
  return (
    <ActionDialog
      title="Cancel this payment?"
      confirmLabel="Cancel the payment"
      dismissLabel="Keep it"
      danger
      onClose={onClose}
      onConfirm={async () => {
        if (reason.trim().length < 3) {
          throw new Error('Say why, so you and the tenant both know.');
        }
        const result = await coreService.post<object>(
          `/payments/${payment.id}/cancel`,
          { reason },
        );
        if (result.error) throw new Error(result.error);
        await queryClient.invalidateQueries();
        toast.success('Payment cancelled.');
      }}
    >
      <Typography>
        {`The ${amount} will stop counting, and its receipt will no longer be valid. The payment stays on record. You can't undo this.`}
      </Typography>
      <TextField
        label="Why?"
        required
        multiline
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        helperText={`${tenant} will see this. Like "I typed the wrong amount"`}
        slotProps={{ htmlInput: { maxLength: 300 } }}
      />
    </ActionDialog>
  );
}
