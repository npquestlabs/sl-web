import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Autocomplete,
  InputAdornment,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { z } from 'zod';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { ActionDialog } from '@repo/ui/components/action-dialog';
import { Facts } from '@repo/ui/components/section';
import {
  formatDate,
  formatMoney,
  fullName,
  PAYMENT_METHODS,
  PAYMENT_TYPES,
} from '@repo/utils/format';
import { afterPaying, parseAmount } from '@repo/utils/rent';
import { EntityForm } from '@repo/ui/components/entity-form';
import { useBalance } from './use-leases';

type Lease = Schema<'LeaseDetail'>;

const today = () => new Date().toISOString().slice(0, 10);

/** Card payments only happen online, where they record themselves */
const METHODS = ['MOBILE_MONEY', 'CASH', 'BANK_TRANSFER'] as const;

const PaymentSchema = z.object({
  leaseId: z.string().min(1, 'Choose who paid'),
  type: z.enum(['RENT', 'DEPOSIT', 'UTILITY', 'MAINTENANCE']),
  amount: z
    .string()
    .refine((v) => parseAmount(v) !== null, 'Type the amount, like 1500'),
  method: z.enum(METHODS, 'Choose how they paid'),
  paidAt: z
    .string()
    .min(1, 'Choose the day they paid')
    .refine((d) => d <= today(), 'This day has not come yet'),
  transactionRef: z.string().trim().max(255, 'This is too long'),
});
type Values = z.infer<typeof PaymentSchema>;

/**
 * Our own number for a payment that has none, like cash. The API never saves
 * the same number twice, so trying again after a lost connection is safe.
 */
const newReference = () =>
  'REC-' +
  [...crypto.getRandomValues(new Uint8Array(6))]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

const place = (l: Lease) => `${l.unit.label}, ${l.unit.complex.name}`;
const isCurrent = (l: Lease) => (l.status ?? 'ACTIVE') === 'ACTIVE';
const hasTransactionId = (method: Values['method']) =>
  method === 'MOBILE_MONEY' || method === 'BANK_TRANSFER';

/** Record money a tenant already paid. Checked once more before it is saved */
export function PaymentForm({
  leases,
  leaseId = '',
}: {
  leases: Lease[];
  /** Already chosen, when coming from a lease or the late rent list */
  leaseId?: string;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [reference] = useState(newReference);
  const [checking, setChecking] = useState<Values>();

  // Nothing is owed on a lease nobody has signed yet. Current leases come first
  const choices = leases
    .filter((l) => l.status !== 'DRAFT')
    .sort((a, b) => Number(isCurrent(b)) - Number(isCurrent(a)));

  const {
    register,
    control,
    watch,
    setValue,
    handleSubmit,
    formState: { errors, dirtyFields },
  } = useForm<Values>({
    resolver: zodResolver(PaymentSchema),
    defaultValues: {
      leaseId: choices.some((l) => l.id === leaseId) ? leaseId : '',
      type: 'RENT',
      amount: '',
      method: '' as Values['method'],
      paidAt: today(),
      transactionRef: '',
    },
  });

  const chosen = watch('leaseId');
  const type = watch('type');
  const method = watch('method');
  const lease = choices.find((l) => l.id === chosen);
  const { data: balance } = useBalance(chosen);
  const money = (n: string | number) => formatMoney(n, lease?.rentCurrency);

  // Fill in what is owed, until the landlord types an amount
  const typedAmount = Boolean(dirtyFields.amount);
  useEffect(() => {
    if (typedAmount) return;
    let owed = 0;
    if (type === 'RENT' && balance) {
      owed = Number(balance.dueNow) || Number(balance.nextPayment?.amount ?? 0);
    }
    setValue('amount', owed ? String(owed) : '');
  }, [balance, type, typedAmount, setValue]);

  let owedHint: string | undefined;
  if (type === 'RENT' && balance) {
    const next = balance.nextPayment;
    if (Number(balance.dueNow) > 0) {
      owedHint = `${money(balance.dueNow)} is owed now`;
    } else if (next) {
      owedHint = `Nothing is owed now. Next rent is ${money(next.amount)}, due ${formatDate(next.dueDate)}`;
    } else {
      owedHint = 'All the rent on this lease is paid';
    }
  }

  const save = async (v: Values) => {
    const amount = parseAmount(v.amount)!;
    let result;
    try {
      result = await coreService.post<Schema<'Payment'>>('/payments', {
        leaseId: v.leaseId,
        type: v.type,
        amount,
        method: v.method,
        paidAt: v.paidAt,
        transactionRef: v.transactionRef || reference,
      });
    } catch (e) {
      throw new Error(
        `${(e as Error).message} It is safe to save again: the payment will not be recorded twice.`,
        { cause: e },
      );
    }
    if (result.error) throw new Error(result.error);
    // The API answers a number it knows with the payment it already has
    const same =
      Number(result.amount) === amount &&
      result.type === v.type &&
      result.method === v.method &&
      result.paidAt?.slice(0, 10) === v.paidAt;
    await queryClient.invalidateQueries();
    if (!same) {
      throw new Error(
        `This payment was already recorded, as ${formatMoney(result.amount, result.currency)} on ${formatDate(result.paidAt)}. Nothing new was saved.`,
      );
    }
    toast.success('Payment recorded.');
    navigate(`/dashboard/leases/${v.leaseId}`, { replace: true });
  };

  const field = (name: keyof Values, hint?: string) => ({
    ...register(name),
    error: Boolean(errors[name]),
    helperText: errors[name]?.message ?? hint,
  });

  return (
    <>
      <EntityForm
        onSubmit={(e) =>
          void handleSubmit((v) =>
            setChecking({
              ...v,
              // Typed, then changed to cash: the box is hidden, so don't send it
              transactionRef: hasTransactionId(v.method)
                ? v.transactionRef
                : '',
            }),
          )(e)
        }
        saving={false}
        error={null}
        submitLabel="Continue"
        cancelTo={
          leaseId ? `/dashboard/leases/${leaseId}` : '/dashboard/payments'
        }
      >
        <Controller
          control={control}
          name="leaseId"
          render={({ field: f }) => (
            <Autocomplete
              options={choices}
              value={lease ?? null}
              onChange={(_e, l) => f.onChange(l?.id ?? '')}
              onBlur={f.onBlur}
              getOptionLabel={(l) => `${fullName(l.tenant)}, ${place(l)}`}
              getOptionKey={(l) => l.id}
              isOptionEqualToValue={(a, b) => a.id === b.id}
              noOptionsText="Nobody found"
              renderOption={({ key, ...props }, l) => (
                <li key={key} {...props}>
                  <div>
                    <Typography>{fullName(l.tenant)}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {place(l)}
                      {!isCurrent(l) &&
                        `. Old lease, ${formatDate(l.startedAt)} to ${formatDate(l.endsAt)}`}
                    </Typography>
                  </div>
                </li>
              )}
              renderInput={(params) => (
                <TextField
                  {...params}
                  inputRef={f.ref}
                  label="Who paid?"
                  required
                  error={Boolean(errors.leaseId)}
                  helperText={
                    errors.leaseId?.message ?? 'Type a name, unit or property'
                  }
                />
              )}
            />
          )}
        />
        <TextField
          label="What is it for?"
          select
          {...field('type')}
          value={type}
        >
          {Object.entries(PAYMENT_TYPES).map(([value, label]) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Amount"
          required
          {...field('amount', owedHint)}
          slotProps={{
            htmlInput: { inputMode: 'decimal' },
            inputLabel: { shrink: true },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  {!lease || lease.rentCurrency === 'GHS'
                    ? 'GH₵'
                    : lease.rentCurrency}
                </InputAdornment>
              ),
            },
          }}
        />
        <TextField
          label="How did they pay?"
          select
          required
          {...field('method')}
          value={method}
        >
          {METHODS.map((m) => (
            <MenuItem key={m} value={m}>
              {PAYMENT_METHODS[m]}
            </MenuItem>
          ))}
        </TextField>
        {hasTransactionId(method) && (
          <TextField
            label="Transaction ID"
            {...field(
              'transactionRef',
              'From the payment message. You can leave this empty',
            )}
          />
        )}
        <TextField
          label="When did they pay?"
          type="date"
          required
          {...field('paidAt')}
          slotProps={{
            inputLabel: { shrink: true },
            htmlInput: { max: today() },
          }}
        />
      </EntityForm>

      {/* Outside the form above: submitting one must not submit the other */}
      {checking && lease && (
        <ActionDialog
          title="Is this right?"
          confirmLabel="Save payment"
          onClose={() => setChecking(undefined)}
          onConfirm={() => save(checking)}
        >
          <Facts
            items={[
              {
                label: 'From',
                value: `${fullName(lease.tenant)}\n${place(lease)}`,
              },
              { label: 'Amount', value: money(parseAmount(checking.amount)!) },
              { label: 'For', value: PAYMENT_TYPES[checking.type] },
              {
                label: 'Paid by',
                value: `${PAYMENT_METHODS[checking.method]}, ${formatDate(checking.paidAt)}`,
              },
              ...(checking.transactionRef
                ? [{ label: 'Transaction ID', value: checking.transactionRef }]
                : []),
            ]}
          />
          {checking.type === 'RENT' && balance && (
            <Effect
              {...afterPaying(balance, parseAmount(checking.amount)!)}
              money={money}
            />
          )}
          <Typography>
            You can&apos;t change a payment after saving it. If it is wrong, you
            have to cancel it and record it again.
          </Typography>
        </ActionDialog>
      )}
    </>
  );
}

/** What this payment does to the rent, so a wrong amount stands out */
function Effect({
  stillOwed,
  ahead,
  tooMuch,
  money,
}: ReturnType<typeof afterPaying> & { money: (n: number) => string }) {
  if (tooMuch) {
    return (
      <Alert severity="warning">
        {`This is ${money(tooMuch)} more than all the rent left on this lease. Check the amount.`}
      </Alert>
    );
  }
  let message = 'After this, nothing more is owed now.';
  if (stillOwed) message = `After this, ${money(stillOwed)} is still owed.`;
  else if (ahead) {
    message = `${money(ahead)} of this goes towards rent that is not due yet.`;
  }
  return <Alert severity="info">{message}</Alert>;
}
