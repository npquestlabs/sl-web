import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Link as MuiLink,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { ActionDialog } from '@repo/ui/components/action-dialog';
import { AgreementDownload, LeaseTerms } from '@repo/ui/components/lease-terms';
import { DownloadButton } from '@repo/ui/components/download-button';
import { PageHeader } from '@repo/ui/components/page-header';
import { Facts, Section } from '@repo/ui/components/section';
import { EmptyState } from '@repo/ui/components/states';
import { StatusChip } from '@repo/ui/components/status-chip';
import {
  formatDate,
  formatMoney,
  fullName,
  leaseEnd,
} from '@repo/utils/format';
import { LeaseNextStep } from '~/components/lease-next-step';
import { PaymentsList } from '~/components/payments-list';
import { useBalance } from '~/components/use-leases';
import { Entity } from '@repo/ui/components/entity';

type Lease = Schema<'LeaseDetail'>;

export default function LeasePage() {
  return (
    <Entity<Lease> path="/leases" missing="We couldn't open this lease">
      {(lease) => <LeaseView key={lease.id} lease={lease} />}
    </Entity>
  );
}

function LeaseView({ lease }: { lease: Lease }) {
  const [dialog, setDialog] = useState<'renew' | 'end'>();
  const draft = lease.status === 'DRAFT';
  const active = lease.status === 'ACTIVE';

  return (
    <>
      <PageHeader
        title={fullName(lease.tenant)}
        description={
          <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
            <span>
              {'Lease for '}
              <MuiLink
                component={Link}
                to={`/dashboard/properties/units/${lease.unitId}`}
              >
                {lease.unit.label}, {lease.unit.complex.name}
              </MuiLink>
            </span>
            <StatusChip kind="lease" status={lease.status ?? 'ACTIVE'} />
          </Stack>
        }
        back={{ to: '/dashboard/leases', label: 'Leases' }}
      />

      {draft ? (
        <LeaseNextStep lease={lease} />
      ) : (
        <>
          <Rent lease={lease} />
          <Payments leaseId={lease.id} />
        </>
      )}

      <Section
        title="What you agreed"
        action={
          draft && (
            <Button component={Link} to={`/dashboard/leases/${lease.id}/edit`}>
              Change
            </Button>
          )
        }
      >
        <LeaseTerms lease={lease} viewer="landlord" />
        <AgreementDownload leaseId={lease.id} />
      </Section>

      {lease.terminatedAt && (
        <Alert severity="info">
          {`This lease was ended early on ${formatDate(lease.terminatedAt)}.`}
        </Alert>
      )}

      {(active || lease.status === 'EXPIRED') && (
        <Section title="Renew or end">
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button variant="outlined" onClick={() => setDialog('renew')}>
              Renew the lease
            </Button>
            {active && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => setDialog('end')}
              >
                End it early
              </Button>
            )}
          </Stack>
        </Section>
      )}
      {dialog === 'renew' && (
        <RenewDialog lease={lease} onClose={() => setDialog(undefined)} />
      )}
      {dialog === 'end' && (
        <EndDialog lease={lease} onClose={() => setDialog(undefined)} />
      )}
    </>
  );
}

/** Is the rent paid? The first thing a landlord wants to know */
function Rent({ lease }: { lease: Lease }) {
  const { data, error } = useBalance(lease.id);
  const money = (n: string) => formatMoney(n, lease.rentCurrency);

  if (!data) {
    return (
      <Section title="Rent">
        {error ? (
          <Alert severity="error">{error.message}</Alert>
        ) : (
          <Skeleton variant="rounded" height={160} />
        )}
      </Section>
    );
  }

  const late = Number(data.overdue) > 0;
  const due = Number(data.dueNow) > 0;
  let severity: 'error' | 'warning' | 'success' = 'success';
  let message = 'Nothing is owed right now';
  if (late) {
    severity = 'error';
    message = `${money(data.overdue)} is late`;
  } else if (due) {
    severity = 'warning';
    message = `${money(data.dueNow)} is due now`;
  }

  const facts = [{ label: 'Paid so far', value: money(data.paid) }];
  if (data.nextPayment) {
    facts.push({
      label: due ? 'Oldest unpaid rent' : 'Next rent',
      value: `${money(data.nextPayment.amount)}, due ${formatDate(data.nextPayment.dueDate)}`,
    });
  }
  return (
    <Section
      title="Rent"
      action={
        <Button
          component={Link}
          to={`/dashboard/payments/record?lease=${lease.id}`}
          variant="contained"
        >
          Record a payment
        </Button>
      }
    >
      <Stack spacing={1.5}>
        <Alert severity={severity}>{message}</Alert>
        <Facts items={facts} />
      </Stack>
    </Section>
  );
}

/** What has been paid on this lease, newest first */
function Payments({ leaseId }: { leaseId: string }) {
  const [page, setPage] = useState(1);
  return (
    <Section
      title="Payments"
      action={
        <DownloadButton
          path={`/leases/${leaseId}/rent-card`}
          fileName="rent-card.pdf"
          label="Rent card (PDF)"
        />
      }
    >
      <PaymentsList
        named="date"
        filter={{ leaseId, status: 'COMPLETED' }}
        pageSize={5}
        page={page}
        setPage={setPage}
        empty={<EmptyState title="No payments recorded yet" />}
      />
    </Section>
  );
}

function RenewDialog({
  lease,
  onClose,
}: {
  lease: Lease;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const firstDay = new Date(lease.endsAt);
  firstDay.setUTCDate(firstDay.getUTCDate() + 1);
  const starts = firstDay.toISOString().slice(0, 10);
  const [newEnd, setNewEnd] = useState(leaseEnd(starts, 12));
  const [advance, setAdvance] = useState('0');

  return (
    <ActionDialog
      title="Renew the lease"
      confirmLabel="Renew"
      onClose={onClose}
      onConfirm={async () => {
        const result = await coreService.post<{ id: string }>(
          `/leases/${lease.id}/renew`,
          { newEndsAt: newEnd, advanceMonths: Number(advance) },
        );
        if (result.error) throw new Error(result.error);
        await queryClient.invalidateQueries();
        toast.success('Lease renewed. This is the new one.');
        navigate(`/dashboard/leases/${result.id}`);
      }}
    >
      <Typography>
        {`A new lease starts on ${formatDate(starts)} with the same rent, ${formatMoney(lease.rentAmount, lease.rentCurrency)}, and the same terms.`}
      </Typography>
      <TextField
        label="New last day"
        type="date"
        required
        value={newEnd}
        onChange={(e) => setNewEnd(e.target.value)}
        slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: starts } }}
      />
      <TextField
        label="Months paid in advance"
        type="number"
        required
        value={advance}
        onChange={(e) => setAdvance(e.target.value)}
        slotProps={{ htmlInput: { min: 0, max: 60, step: 1 } }}
      />
    </ActionDialog>
  );
}

function EndDialog({ lease, onClose }: { lease: Lease; onClose: () => void }) {
  const queryClient = useQueryClient();
  return (
    <ActionDialog
      title="End this lease today?"
      confirmLabel="End the lease"
      danger
      onClose={onClose}
      onConfirm={async () => {
        const result = await coreService.put<object>(
          `/leases/${lease.id}/terminate`,
        );
        if (result.error) throw new Error(result.error);
        await queryClient.invalidateQueries();
        toast.success('The lease has ended.');
      }}
    >
      <Typography>
        {`${fullName(lease.tenant)} will no longer be renting ${lease.unit.label}. Rent already owed stays on record. You can't undo this.`}
      </Typography>
    </ActionDialog>
  );
}
