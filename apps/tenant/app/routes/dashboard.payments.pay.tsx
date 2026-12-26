import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Alert,
  Button,
  InputAdornment,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Link, useSearchParams } from 'react-router';
import { z } from 'zod';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import type { Paginated } from '@repo/types';
import { EntityForm } from '@repo/ui/components/entity-form';
import { PageHeader } from '@repo/ui/components/page-header';
import { Facts } from '@repo/ui/components/section';
import { EmptyState, ErrorState } from '@repo/ui/components/states';
import {
  formatDate,
  formatDateTime,
  formatMoney,
  PAYMENT_TYPES,
} from '@repo/utils/format';
import { afterPaying, parseAmount } from '@repo/utils/rent';
import {
  canPay,
  isRunning,
  owes,
  place,
  useMyLeases,
  type MyLease,
} from '~/components/my-leases';

const PaySchema = z.object({
  leaseId: z.string().min(1, 'Choose what you are paying for'),
  type: z.enum(['RENT', 'DEPOSIT', 'UTILITY', 'MAINTENANCE']),
  amount: z
    .string()
    .refine((v) => parseAmount(v) !== null, 'Type the amount, like 1500'),
});
type Values = z.infer<typeof PaySchema>;

export default function PayPage() {
  const asked = useSearchParams()[0].get('lease');
  const { data, error, refetch } = useMyLeases();
  const leases = data?.filter(canPay);

  let body = <Skeleton variant="rounded" height={280} sx={{ maxWidth: 640 }} />;
  if (leases?.length) {
    const first =
      leases.find((l) => l.id === asked) ?? leases.find(owes) ?? leases[0]!;
    body = <PayForm leases={leases} first={first} />;
  } else if (leases) {
    body = (
      <Paper variant="outlined">
        <EmptyState
          title="There is nothing to pay online"
          action={
            <Button component={Link} to="/dashboard" variant="outlined">
              Go to Home
            </Button>
          }
        >
          If you owe rent, pay your landlord directly and ask them to record it
          here.
        </EmptyState>
      </Paper>
    );
  } else if (error) {
    body = (
      <Paper variant="outlined">
        <ErrorState
          title="We couldn't open this page"
          message={error.message}
          onRetry={() => void refetch()}
        />
      </Paper>
    );
  }
  return (
    <>
      <PageHeader
        title="Pay online"
        description="With mobile money or a card. You see the full cost before you pay."
        back={{ to: '/dashboard', label: 'Home' }}
      />
      {body}
    </>
  );
}

/** What to suggest: what is owed, or else the next rent */
const suggested = (l: MyLease) =>
  owes(l) ? l.rent.dueNow : (l.rent.nextPayment?.amount ?? '');

const plain = (amount: string) => (amount ? String(Number(amount)) : '');

function PayForm({ leases, first }: { leases: MyLease[]; first: MyLease }) {
  const [checkout, setCheckout] = useState<Schema<'Checkout'>>();
  const [reviewing, setReviewing] = useState(false);
  const {
    register,
    control,
    watch,
    setValue,
    setError,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(PaySchema),
    defaultValues: {
      leaseId: first.id,
      type: 'RENT',
      amount: plain(suggested(first)),
    },
  });
  const type = watch('type');
  const leaseId = watch('leaseId');
  const lease = leases.find((l) => l.id === leaseId) ?? first;
  const running = isRunning(lease);
  const money = (n: string | number) => formatMoney(n, lease.rentCurrency);

  const { data: balance } = useQuery({
    queryKey: ['leases', 'balance', lease.id],
    queryFn: async () => {
      const result = await coreService.get<Schema<'LeaseBalance'>>(
        `/leases/${lease.id}/balance`,
      );
      if (result.error) throw new Error(result.error);
      return result;
    },
  });

  const start = useMutation({
    mutationFn: async (v: Values) => {
      const result = await coreService.post<Schema<'Checkout'>>(
        '/payments/checkout',
        { leaseId: v.leaseId, type: v.type, amount: parseAmount(v.amount)! },
      );
      if (result.error) throw new Error(result.error);
      return result;
    },
    onSuccess: (made) => {
      setCheckout(made);
      setReviewing(true);
    },
  });

  const review = (v: Values) => {
    const amount = parseAmount(v.amount)!;
    if (!running && amount > Number(lease.rent.dueNow)) {
      setError('amount', {
        message: `You owe ${money(lease.rent.dueNow)} on this old lease. You can't pay more than that.`,
      });
      return;
    }
    if (v.type === 'RENT' && balance) {
      const { tooMuch } = afterPaying(balance, amount);
      if (tooMuch) {
        setError('amount', {
          message: `This is ${money(tooMuch)} more than all the rent left on this lease. Check the amount.`,
        });
        return;
      }
    }
    // Went back and changed nothing: the same payment, not a second one
    const before = start.variables;
    if (
      checkout &&
      before?.leaseId === v.leaseId &&
      before.type === v.type &&
      parseAmount(before.amount) === amount
    ) {
      setReviewing(true);
      return;
    }
    start.mutate(v);
  };

  if (checkout && reviewing) {
    return (
      <Review
        checkout={checkout}
        where={place(lease)}
        what={PAYMENT_TYPES[type]}
        onBack={() => setReviewing(false)}
      />
    );
  }

  let hint: string | undefined;
  if (type === 'RENT') {
    const next = lease.rent.nextPayment;
    if (owes(lease)) {
      hint = `You owe ${money(lease.rent.dueNow)}. You can pay a part of it`;
    } else if (next) {
      hint = `You owe nothing now. Next rent is ${money(next.amount)}, due ${formatDate(next.dueDate)}`;
    }
  }

  return (
    <Stack spacing={2}>
      <Unfinished leaseId={lease.id} />
      <EntityForm
        onSubmit={(e) => void handleSubmit(review)(e)}
        saving={start.isPending}
        error={start.error}
        submitLabel="Continue"
        cancelTo="/dashboard"
      >
        {leases.length > 1 ? (
          <Controller
            control={control}
            name="leaseId"
            render={({ field }) => (
              <TextField
                select
                label="Which home?"
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  const chosen = leases.find((l) => l.id === e.target.value)!;
                  // What is owed differs, and an old lease only takes rent
                  setValue('type', 'RENT');
                  setValue('amount', plain(suggested(chosen)), {
                    shouldValidate: true,
                  });
                }}
              >
                {leases.map((l) => (
                  <MenuItem key={l.id} value={l.id}>
                    {place(l)}
                    {!isRunning(l) &&
                      ` (old lease, ended ${formatDate(l.terminatedAt ?? l.endsAt)})`}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        ) : (
          <Typography sx={{ fontWeight: 600 }}>{place(lease)}</Typography>
        )}
        {running && (
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <TextField
                select
                label="What is it for?"
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  setValue(
                    'amount',
                    e.target.value === 'RENT' ? plain(suggested(lease)) : '',
                  );
                }}
              >
                {Object.entries(PAYMENT_TYPES).map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        )}
        <TextField
          label="Amount"
          required
          {...register('amount')}
          error={Boolean(errors.amount)}
          helperText={errors.amount?.message ?? hint}
          slotProps={{
            htmlInput: { inputMode: 'decimal' },
            inputLabel: { shrink: true },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  {lease.rentCurrency === 'GHS' ? 'GH₵' : lease.rentCurrency}
                </InputAdornment>
              ),
            },
          }}
        />
      </EntityForm>
    </Stack>
  );
}

/** Nobody should pay twice because the first payment was slow to show */
function Unfinished({ leaseId }: { leaseId: string }) {
  const { data } = useQuery({
    queryKey: ['payments', 'unfinished', leaseId],
    queryFn: async () => {
      const result = await coreService.get<Paginated<Schema<'Payment'>>>(
        '/payments',
        { params: { mine: true, leaseId, status: 'PENDING', limit: 1 } },
      );
      if (result.error) throw new Error(result.error);
      return result.data;
    },
  });
  const last = data?.[0];
  if (!last) return null;
  return (
    <Alert
      severity="info"
      sx={{ maxWidth: 640 }}
      action={
        <Button
          component={Link}
          to={`/dashboard/payments/${last.id}`}
          color="inherit"
          sx={{ whiteSpace: 'nowrap' }}
        >
          Check it
        </Button>
      }
    >
      {`You started a payment of ${formatMoney(last.amount, last.currency)} on ${formatDateTime(last.createdAt ?? new Date())}. If you finished it, check it before you pay again.`}
    </Alert>
  );
}

/** The full cost, before any money moves */
function Review({
  checkout,
  where,
  what,
  onBack,
}: {
  checkout: Schema<'Checkout'>;
  where: string;
  what: string;
  onBack: () => void;
}) {
  const [leaving, setLeaving] = useState(false);
  const { currency, amount, fee, total } = checkout.breakdown;
  return (
    <Paper
      variant="outlined"
      component="section"
      aria-live="polite"
      sx={{ p: { xs: 2, sm: 3 }, maxWidth: 640 }}
    >
      <Typography component="h2" variant="h5" sx={{ mb: 2 }}>
        Is this right?
      </Typography>
      <Facts
        items={[
          { label: 'Home', value: where },
          { label: what, value: formatMoney(amount, currency) },
          { label: 'Payment service fee', value: formatMoney(fee, currency) },
          {
            label: 'You pay',
            value: <strong>{formatMoney(total, currency)}</strong>,
          },
        ]}
      />
      <Typography sx={{ my: 2 }}>
        Next you go to Paystack, a secure payment page. It brings you back here
        when you are done.
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        <Button
          variant="contained"
          loading={leaving}
          onClick={() => {
            setLeaving(true);
            // Coming back with the browser's Back button must not find it stuck
            window.addEventListener('pageshow', () => setLeaving(false), {
              once: true,
            });
            window.location.assign(checkout.authorizationUrl);
          }}
        >
          {`Pay ${formatMoney(total, currency)}`}
        </Button>
        <Button onClick={onBack} disabled={leaving}>
          Change it
        </Button>
      </Stack>
    </Paper>
  );
}
