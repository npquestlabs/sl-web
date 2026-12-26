import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  InputAdornment,
  Link as MuiLink,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { z } from 'zod';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { LEAVING_EARLY, RENEWAL } from '@repo/ui/components/lease-terms';
import {
  formatDate,
  fullName,
  leaseEnd,
  RENT_PERIODS,
} from '@repo/utils/format';
import { EntityForm } from '@repo/ui/components/entity-form';
import { Picker } from './picker';

export type UnitChoice = {
  id: string;
  label: string;
  rentAmount: string | null;
  rentCurrency: string | null;
  leaseStatus?: string | null;
  complex: { id: string; name: string };
};
export type TenantChoice = Schema<'TenantViewOutput'>;
type Lease = Schema<'LeaseDetail'>;

const BILLS = ['Electricity', 'Water', 'Waste collection'];
const LENGTHS = { 6: '6 months', 12: '1 year', 24: '2 years', 36: '3 years' };

const money = z
  .string()
  .trim()
  .regex(/^(\d{1,9}(\.\d{1,2})?)?$/, 'Type an amount as a number, like 1500');
const whole = (max: number) =>
  z
    .string()
    .trim()
    .regex(/^\d*$/, 'Type a whole number')
    .refine((n) => Number(n) <= max, `Type ${max} or less`);

const LeaseSchema = z
  .object({
    unit: z.custom<UnitChoice>((u) => Boolean(u), 'Choose a unit'),
    tenant: z.custom<TenantChoice>((t) => Boolean(t), 'Choose a tenant'),
    startedAt: z.string().min(1, 'Choose the first day'),
    months: z.string(),
    endsAt: z.string().min(1, 'Choose the last day'),
    rentAmount: money.refine((n) => Number(n) > 0, 'Type the rent'),
    rentFrequency: z.enum(['MONTHLY', 'QUARTERLY', 'BIANNUAL', 'YEARLY']),
    advanceMonths: whole(60),
    depositAmount: money,
    noticePeriod: whole(365),
    lateFeeAmount: money,
    maxOccupants: whole(100),
    bills: z.record(z.string(), z.string()),
    renewal: z.string(),
    earlyTermination: z.string(),
    houseRules: z.string(),
    specialTerms: z.string().max(5000, 'Use 5,000 letters at most'),
  })
  .refine((l) => !l.endsAt || l.endsAt > l.startedAt, {
    path: ['endsAt'],
    message: 'The last day must be after the first day',
  });
type Values = z.infer<typeof LeaseSchema>;

const day = (date: string) => date.slice(0, 10);
const plain = (n: string | number | null | undefined) =>
  n === null || n === undefined ? '' : String(Number(n));
/** Today on this device's calendar, as 2027-01-31 */
const today = () => new Date().toLocaleDateString('en-CA');

/**
 * What to send. In a new lease an empty box is left out, so the property's
 * usual terms fill it. When changing one, empty means "take it out".
 */
function toBody(v: Values, changing: boolean) {
  const amount = (n: string) => {
    if (n) return Number(n);
    return changing ? 0 : undefined;
  };
  const bills = Object.entries(v.bills)
    .filter(([, payer]) => payer)
    .map(([item, payer]) => ({ item, payer }));
  const rules = v.houseRules
    .split('\n')
    .map((rule) => rule.trim())
    .filter(Boolean);
  return {
    startedAt: v.startedAt,
    endsAt: v.endsAt,
    rentAmount: Number(v.rentAmount),
    rentFrequency: v.rentFrequency,
    advanceMonths: Number(v.advanceMonths),
    depositAmount: amount(v.depositAmount),
    lateFeeAmount: amount(v.lateFeeAmount),
    maxOccupants: amount(v.maxOccupants),
    noticePeriod: Number(v.noticePeriod) || (changing ? 30 : undefined),
    utilities: changing || bills.length ? bills : undefined,
    houseRules: changing || rules.length ? rules : undefined,
    renewal: v.renewal || undefined,
    earlyTermination: v.earlyTermination || undefined,
    specialTerms: changing ? v.specialTerms : v.specialTerms || undefined,
  };
}

/** Prepare a lease, or change one that nobody has signed yet */
export function LeaseForm({
  lease,
  unit = null,
  tenant = null,
}: {
  lease?: Lease;
  /** Already chosen, when coming from their page */
  unit?: UnitChoice | null;
  tenant?: TenantChoice | null;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const start = lease ? day(lease.startedAt) : today();

  const {
    register,
    control,
    watch,
    setValue,
    getValues,
    handleSubmit,
    formState: { errors, isSubmitted },
  } = useForm<Values>({
    resolver: zodResolver(LeaseSchema),
    defaultValues: {
      // A lease being changed keeps its unit and tenant: the form hides them
      unit: (lease?.unit ?? unit) as UnitChoice,
      tenant: (lease?.tenant ?? tenant) as unknown as TenantChoice,
      startedAt: start,
      months: lease
        ? (Object.keys(LENGTHS).find(
            (m) => leaseEnd(start, Number(m)) === day(lease.endsAt),
          ) ?? '')
        : '12',
      endsAt: lease ? day(lease.endsAt) : leaseEnd(start, 12),
      rentAmount: plain(lease ? lease.rentAmount : unit?.rentAmount),
      rentFrequency: lease?.rentFrequency ?? 'MONTHLY',
      advanceMonths: String(lease?.advanceMonths ?? 0),
      depositAmount: plain(lease?.depositAmount),
      noticePeriod: plain(lease?.noticePeriod),
      lateFeeAmount: plain(lease?.lateFeeAmount),
      maxOccupants: plain(lease?.maxOccupants),
      bills: Object.fromEntries([
        ...BILLS.map((bill) => [bill, '']),
        ...(lease?.utilities ?? []).map((u) => [u.item, u.payer]),
      ]) as Record<string, string>,
      renewal: lease?.renewal ?? '',
      earlyTermination: lease?.earlyTermination ?? '',
      houseRules: lease?.houseRules.join('\n') ?? '',
      specialTerms: lease?.specialTerms ?? '',
    },
  });

  const save = useMutation({
    mutationFn: async (v: Values) => {
      const result = lease
        ? await coreService.patch<{ id: string }>(
            `/leases/${lease.id}`,
            toBody(v, true),
          )
        : await coreService.post<{ id: string }>('/leases', {
            ...toBody(v, false),
            unitId: v.unit.id,
            tenantId: v.tenant.id,
            // Nothing starts until it is signed
            draft: true,
          });
      if (result.error) throw new Error(result.error);
      return result.id;
    },
    onSuccess: async (id) => {
      await queryClient.invalidateQueries();
      toast.success(
        lease ? 'Changes saved.' : 'Lease prepared. Check it below.',
      );
      navigate(`/dashboard/leases/${id}`, { replace: true });
    },
  });

  const field = (name: Exclude<keyof Values, 'bills'>, hint?: string) => ({
    ...register(name),
    error: Boolean(errors[name]),
    helperText: (errors[name]?.message as string | undefined) ?? hint,
  });
  const set = (name: 'months' | 'endsAt' | 'rentAmount', value: string) =>
    setValue(name, value, { shouldValidate: isSubmitted });

  const [chosenUnit, months, endsAt, frequency, advance, bills] = watch([
    'unit',
    'months',
    'endsAt',
    'rentFrequency',
    'advanceMonths',
    'bills',
  ]);
  const code = lease?.rentCurrency ?? chosenUnit?.rentCurrency ?? 'GHS';
  const currency = {
    inputLabel: { shrink: true },
    htmlInput: { inputMode: 'decimal' as const },
    input: {
      startAdornment: (
        <InputAdornment position="start">
          {code === 'GHS' ? 'GH₵' : code}
        </InputAdornment>
      ),
    },
  };
  const digits = { htmlInput: { inputMode: 'numeric' as const } };
  const moreHasProblem =
    errors.noticePeriod ||
    errors.lateFeeAmount ||
    errors.maxOccupants ||
    errors.specialTerms;

  return (
    <EntityForm
      onSubmit={(e) => void handleSubmit((v) => save.mutate(v))(e)}
      saving={save.isPending}
      error={save.error}
      submitLabel={lease ? 'Save changes' : 'Prepare lease'}
      cancelTo={lease ? `/dashboard/leases/${lease.id}` : '/dashboard/leases'}
    >
      {!lease && (
        <>
          <Controller
            control={control}
            name="unit"
            render={({ field: f }) => (
              <Picker<UnitChoice>
                path="/units"
                label="Unit"
                value={f.value ?? null}
                onChange={(u) => {
                  f.onChange(u);
                  if (u?.rentAmount) {
                    const { months } = RENT_PERIODS[frequency];
                    set('rentAmount', plain(Number(u.rentAmount) * months));
                  }
                }}
                name={(u) => `${u.label}, ${u.complex.name}`}
                hint={(u) =>
                  u.leaseStatus === 'ACTIVE' ? 'Rented now' : 'Empty'
                }
                error={Boolean(errors.unit)}
                helperText={errors.unit?.message as string | undefined}
              />
            )}
          />
          <div>
            <Controller
              control={control}
              name="tenant"
              render={({ field: f }) => (
                <Picker<TenantChoice>
                  path="/tenants"
                  label="Tenant"
                  value={f.value ?? null}
                  onChange={f.onChange}
                  name={fullName}
                  hint={(t) => t.phone ?? t.email ?? ''}
                  error={Boolean(errors.tenant)}
                  helperText={errors.tenant?.message as string | undefined}
                />
              )}
            />
            <MuiLink
              component={Link}
              to={`/dashboard/tenants/create${chosenUnit ? `?unit=${chosenUnit.id}` : ''}`}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: 44,
              }}
            >
              Not in the list? Add a tenant
            </MuiLink>
          </div>
        </>
      )}

      <TextField
        label="First day"
        type="date"
        required
        {...field('startedAt')}
        {...register('startedAt', {
          onChange: (e: { target: { value: string } }) => {
            if (e.target.value && months) {
              set('endsAt', leaseEnd(e.target.value, Number(months)));
            }
          },
        })}
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <TextField
        label="How long"
        select
        value={months}
        onChange={(e) => {
          set('months', e.target.value);
          const from = getValues('startedAt');
          if (e.target.value && from) {
            set('endsAt', leaseEnd(from, Number(e.target.value)));
          }
        }}
        helperText={months && endsAt && `The last day is ${formatDate(endsAt)}`}
        slotProps={{ select: { displayEmpty: true } }}
      >
        {Object.entries(LENGTHS).map(([value, label]) => (
          <MenuItem key={value} value={value}>
            {label}
          </MenuItem>
        ))}
        <MenuItem value="">Choose the last day myself</MenuItem>
      </TextField>
      {!months && (
        <TextField
          label="Last day"
          type="date"
          required
          {...field('endsAt')}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      )}

      <TextField
        label="Rent is paid every"
        select
        value={frequency}
        onChange={(e) => {
          const next = e.target.value as Values['rentFrequency'];
          const monthly =
            Number(getValues('rentAmount')) / RENT_PERIODS[frequency].months;
          setValue('rentFrequency', next);
          // The same rent, counted over the new period
          if (monthly > 0) {
            const { months } = RENT_PERIODS[next];
            set('rentAmount', plain((monthly * months).toFixed(2)));
          }
        }}
      >
        {Object.entries(RENT_PERIODS).map(([value, { name }]) => (
          <MenuItem key={value} value={value}>
            {name}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        label={`Rent for every ${RENT_PERIODS[frequency].name}`}
        required
        {...field('rentAmount')}
        slotProps={currency}
      />
      <TextField
        label="Months paid in advance"
        {...field(
          'advanceMonths',
          Number(advance) > 6
            ? "Ghana's Rent Act limits this to 6 months"
            : 'Rent paid before moving in. Type 0 if there is none',
        )}
        slotProps={digits}
      />
      <TextField
        label="Deposit"
        {...field('depositAmount', 'Money you return when they leave')}
        slotProps={currency}
      />

      <Accordion
        variant="outlined"
        disableGutters
        {...(moreHasProblem && { expanded: true })}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography component="span">
            Bills, rules and other terms (you can skip this)
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Stack spacing={2.5}>
            {Object.entries(bills).map(([bill, payer]) => (
              <TextField
                key={bill}
                label={`Who pays for ${bill.toLowerCase()}?`}
                select
                value={payer}
                onChange={(e) =>
                  setValue('bills', { ...bills, [bill]: e.target.value })
                }
                slotProps={EMPTY_CHOICE}
              >
                <MenuItem value="">Not in the lease</MenuItem>
                <MenuItem value="TENANT">The tenant</MenuItem>
                <MenuItem value="LANDLORD">You</MenuItem>
              </TextField>
            ))}
            <TextField
              label="Days of notice before leaving"
              {...field('noticePeriod', 'Usually 30 days')}
              slotProps={digits}
            />
            <TextField
              label="Fee for paying late"
              {...field('lateFeeAmount')}
              slotProps={currency}
            />
            <TextField
              label="Most people allowed to live there"
              {...field('maxOccupants')}
              slotProps={digits}
            />
            <TextField
              label="When the lease ends"
              select
              value={watch('renewal')}
              onChange={(e) => setValue('renewal', e.target.value)}
              slotProps={EMPTY_CHOICE}
            >
              {!lease?.renewal && (
                <MenuItem value="">Not in the lease</MenuItem>
              )}
              {Object.entries(RENEWAL).map(([value, label]) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="If the tenant leaves early"
              select
              value={watch('earlyTermination')}
              onChange={(e) => setValue('earlyTermination', e.target.value)}
              slotProps={EMPTY_CHOICE}
            >
              {!lease?.earlyTermination && (
                <MenuItem value="">Not in the lease</MenuItem>
              )}
              {Object.entries(LEAVING_EARLY).map(([value, label]) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="House rules"
              multiline
              minRows={3}
              {...field('houseRules', 'One rule on each line')}
            />
            <TextField
              label="Anything else you agreed"
              multiline
              minRows={3}
              {...field('specialTerms')}
            />
          </Stack>
        </AccordionDetails>
      </Accordion>
    </EntityForm>
  );
}

/** Shows the empty choice's words instead of a blank box */
const EMPTY_CHOICE = {
  select: { displayEmpty: true },
  inputLabel: { shrink: true },
};
