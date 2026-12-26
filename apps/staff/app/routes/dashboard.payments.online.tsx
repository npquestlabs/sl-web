import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { toast } from 'sonner';
import { z } from 'zod';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { ActionDialog } from '@repo/ui/components/action-dialog';
import { Facts, Section } from '@repo/ui/components/section';
import { ErrorState } from '@repo/ui/components/states';
import { formatDate } from '@repo/utils/format';
import { usePayout, type Payout } from '~/components/use-payout';

const KINDS = {
  MOBILE_MONEY: {
    name: 'Mobile money',
    list: 'mobile_money',
    provider: 'Which network?',
    number: 'Mobile money number',
  },
  BANK: {
    name: 'Bank account',
    list: 'bank',
    provider: 'Which bank?',
    number: 'Account number',
  },
} as const;

const AccountSchema = z.object({
  type: z.enum(['MOBILE_MONEY', 'BANK']),
  bankCode: z.string().min(1, 'Choose one'),
  accountNumber: z
    .string()
    // People write numbers in groups
    .transform((v) => v.replace(/[\s-]/g, ''))
    .refine(
      (v) => /^\d{8,20}$/.test(v),
      'Type only the numbers, like 0241234567',
    ),
});
type Values = z.infer<typeof AccountSchema>;

/** Where the rent goes when tenants pay online */
export default function OnlinePaymentsPage() {
  const { data, error, refetch } = usePayout();
  const [changing, setChanging] = useState(false);

  if (data === undefined) {
    return error ? (
      <Paper variant="outlined">
        <ErrorState
          title="We couldn't load this page"
          message={error.message}
          onRetry={() => void refetch()}
        />
      </Paper>
    ) : (
      <Skeleton variant="rounded" height={280} />
    );
  }

  if (data && !changing) {
    return (
      <Section
        title="Where your rent is paid"
        action={<Button onClick={() => setChanging(true)}>Change</Button>}
      >
        <Stack spacing={1.5}>
          <Alert severity="success">Your tenants can pay rent online.</Alert>
          <Facts
            items={[
              { label: KINDS[data.type].name, value: data.bankName },
              {
                label: 'Number',
                value: `Ends in ${data.accountNumberLast4}`,
              },
              ...(data.accountName
                ? [{ label: 'Name on the account', value: data.accountName }]
                : []),
              { label: 'Last changed', value: formatDate(data.updatedAt) },
            ]}
          />
          <Typography color="text.secondary">
            Rent goes straight to this account. Your tenants pay the payment
            service fee, so you get the full rent.
          </Typography>
        </Stack>
      </Section>
    );
  }
  return (
    <AccountForm
      before={data}
      onDone={() => setChanging(false)}
      onCancel={data ? () => setChanging(false) : undefined}
    />
  );
}

function AccountForm({
  before,
  onDone,
  onCancel,
}: {
  before: Payout | null;
  onDone: () => void;
  onCancel?: () => void;
}) {
  const queryClient = useQueryClient();
  const [checking, setChecking] = useState<Values>();
  const {
    register,
    control,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(AccountSchema),
    defaultValues: {
      type: before?.type ?? 'MOBILE_MONEY',
      bankCode: '',
      accountNumber: '',
    },
  });
  const type = watch('type');
  const kind = KINDS[type];
  const providers = useQuery({
    queryKey: ['payout', 'providers', kind.list],
    staleTime: Infinity,
    queryFn: async () => {
      const result = await coreService.get<Schema<'Bank'>[]>('/payouts/banks', {
        params: { type: kind.list },
      });
      if (result.error) throw new Error(result.error);
      return result;
    },
  });
  const nameOf = (code: string) =>
    providers.data?.find((b) => b.code === code)?.name ?? '';

  const save = async (v: Values) => {
    const result = await coreService.put<Payout>('/payouts/account', v, {
      // The account is looked up while we wait
      timeout: 45_000,
    });
    if (result.error) throw new Error(result.error);
    queryClient.setQueryData(['payout'], result);
    toast.success('Saved. Your tenants can pay rent online.');
    onDone();
  };

  return (
    <>
      <Paper
        variant="outlined"
        component="form"
        noValidate
        onSubmit={(e) => void handleSubmit(setChecking)(e)}
        sx={{ p: { xs: 2, sm: 3 }, maxWidth: 640 }}
      >
        <Stack spacing={2.5}>
          <div>
            <Typography component="h2" variant="h5">
              {before
                ? 'Change where your rent is paid'
                : 'Let your tenants pay online'}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              Say where the rent should go. It comes straight to you, and your
              tenants pay the payment service fee.
            </Typography>
          </div>
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <TextField
                select
                label="Where should the rent go?"
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  setValue('bankCode', '');
                }}
              >
                {Object.entries(KINDS).map(([value, { name }]) => (
                  <MenuItem key={value} value={value}>
                    {name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
          {providers.error ? (
            <Alert
              severity="error"
              action={
                <Button
                  color="inherit"
                  onClick={() => void providers.refetch()}
                >
                  Try again
                </Button>
              }
            >
              {providers.error.message}
            </Alert>
          ) : (
            <Controller
              control={control}
              name="bankCode"
              render={({ field }) => (
                <TextField
                  select
                  required
                  label={kind.provider}
                  {...field}
                  disabled={!providers.data}
                  error={Boolean(errors.bankCode)}
                  helperText={
                    errors.bankCode?.message ??
                    (providers.data ? undefined : 'Loading the list...')
                  }
                >
                  {(providers.data ?? []).map((b) => (
                    <MenuItem key={b.code} value={b.code}>
                      {b.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          )}
          <TextField
            label={kind.number}
            required
            {...register('accountNumber')}
            error={Boolean(errors.accountNumber)}
            helperText={errors.accountNumber?.message}
            slotProps={{
              htmlInput: { inputMode: 'numeric', autoComplete: 'off' },
            }}
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button
              type="submit"
              variant="contained"
              disabled={!providers.data}
            >
              Continue
            </Button>
            {onCancel && <Button onClick={onCancel}>Cancel</Button>}
          </Stack>
        </Stack>
      </Paper>

      {/* Outside the form above: submitting one must not submit the other */}
      {checking && (
        <ActionDialog
          title="Is this your account?"
          confirmLabel="Yes, save it"
          dismissLabel="Change it"
          onClose={() => setChecking(undefined)}
          onConfirm={() => save(checking)}
        >
          <Facts
            items={[
              {
                label: KINDS[checking.type].name,
                value: nameOf(checking.bankCode),
              },
              { label: 'Number', value: checking.accountNumber },
            ]}
          />
          <Typography>
            Check every number. Rent your tenants pay online goes to this
            account.
          </Typography>
        </ActionDialog>
      )}
    </>
  );
}
