import { Button, Paper, Stack, Typography } from '@mui/material';
import { Link } from 'react-router';
import { StatusChip } from '@repo/ui/components/status-chip';
import { formatDate, formatMoney, fullName } from '@repo/utils/format';
import { canPay, isRunning, owes, place, type MyLease } from './my-leases';

/** What I owe on one home, and the button to pay it */
export function RentCard({
  lease,
  linkToLease,
}: {
  lease: MyLease;
  linkToLease?: boolean;
}) {
  const { rent } = lease;
  const money = (n: string) => formatMoney(n, rent.currency);
  const due = owes(lease);
  const late = Number(rent.overdue) > 0;
  const name = place(lease);

  let detail = 'All the rent on this lease is paid.';
  if (late && Number(rent.overdue) < Number(rent.dueNow)) {
    detail = `${money(rent.overdue)} of this is late.`;
  } else if (late) detail = 'This should have been paid already.';
  else if (due) detail = 'Please pay it in the next few days.';
  else if (rent.nextPayment) {
    detail = `Next rent: ${money(rent.nextPayment.amount)}, due ${formatDate(rent.nextPayment.dueDate)}.`;
  }

  let status: 'LATE' | 'DUE' | 'PAID' = 'PAID';
  if (late) status = 'LATE';
  else if (due) status = 'DUE';

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography component="h3" sx={{ fontWeight: 600 }}>
        {name}
      </Typography>
      {!isRunning(lease) && (
        <Typography variant="body2" color="text.secondary">
          {`Old lease, ended ${formatDate(lease.terminatedAt ?? lease.endsAt)}`}
        </Typography>
      )}
      <Stack
        direction="row"
        sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mt: 1 }}
      >
        {due && (
          <Typography variant="h4" component="p">
            {money(rent.dueNow)}
          </Typography>
        )}
        <StatusChip kind="rent" status={status} />
      </Stack>
      <Typography color="text.secondary" sx={{ mt: 0.5 }}>
        {detail}
      </Typography>
      {due && !lease.canPayOnline && (
        <Typography sx={{ mt: 1 }}>
          {`You can't pay ${fullName(lease.landlord)} online yet. Pay them directly and ask them to record it here.`}
        </Typography>
      )}
      {(canPay(lease) || linkToLease) && (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ mt: 2 }}
        >
          {canPay(lease) && (
            <Button
              component={Link}
              to={`/dashboard/payments/pay?lease=${lease.id}`}
              variant={due ? 'contained' : 'outlined'}
              aria-label={`${due ? 'Pay now' : 'Pay early'}, ${name}`}
            >
              {due ? 'Pay now' : 'Pay early'}
            </Button>
          )}
          {linkToLease && (
            <Button
              component={Link}
              to={`/dashboard/leases/${lease.id}`}
              aria-label={`See the lease, ${name}`}
            >
              See the lease
            </Button>
          )}
        </Stack>
      )}
    </Paper>
  );
}
