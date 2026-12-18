import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { z } from 'zod';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { PageHeader } from '@repo/ui/components/page-header';
import { ID_TYPES } from '@repo/utils/format';
import { changedFields, EntityForm } from '@repo/ui/components/entity-form';
import { InviteLink } from '~/components/invite-link';

const TenantSchema = z
  .object({
    firstName: z.string().trim().min(1, 'Type their first name').max(255),
    lastName: z.string().trim().min(1, 'Type their last name').max(255),
    phone: z
      .string()
      .trim()
      .regex(/^(\+?[\d\s-]{7,20})?$/, 'Type a phone number, like 024 400 0000'),
    email: z.union([
      z.literal(''),
      z.email('Check the email address. It should look like name@example.com'),
    ]),
    address: z
      .string()
      .trim()
      .max(500, 'Use a shorter address')
      .refine((a) => !a || a.length >= 3, 'Type the full address'),
    idType: z.string(),
    idNumber: z.string().trim().toUpperCase(),
  })
  .check((ctx) => {
    const t = ctx.value;
    const problem = (path: string, message: string) =>
      ctx.issues.push({ code: 'custom', input: t, path: [path], message });
    if (!t.phone && !t.email) {
      problem('phone', 'Add a phone number or an email');
    }
    if (t.idType && t.idNumber.length < 4) {
      problem('idNumber', 'Type the number on the card');
    }
    if (t.idNumber && !t.idType) problem('idType', 'Choose which card it is');
    if (
      t.idType === 'GH_CARD' &&
      t.idNumber.length >= 4 &&
      !/^GHA-\d{9}-\d$/.test(t.idNumber)
    ) {
      problem('idNumber', 'A Ghana Card number looks like GHA-123456789-0');
    }
  });
type Values = z.infer<typeof TenantSchema>;

export default function AddTenantPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // Came from a lease being prepared: go back to it with the new tenant
  const forUnit = useSearchParams()[0].get('unit');
  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(TenantSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      address: '',
      idType: '',
      idNumber: '',
    },
  });

  const save = useMutation({
    mutationFn: async (values: Values) => {
      const result = await coreService.post<Schema<'AddTenantResult'>>(
        '/tenants',
        changedFields(values),
      );
      if (result.error) throw new Error(result.error);
      return result;
    },
    onSuccess: async ({ tenant, created, invited, inviteToken }) => {
      await queryClient.invalidateQueries({ queryKey: ['tenants'] });
      if (!created) {
        toast.success(
          `${tenant.firstName} ${tenant.lastName} already uses Smart Landlord with this email, so we added them to your tenants.`,
          { duration: 10_000 },
        );
      } else {
        toast.success(
          invited
            ? `Tenant added. We emailed an invitation to ${tenant.email}.`
            : 'Tenant added.',
          { description: <InviteLink token={inviteToken} /> },
        );
      }
      navigate(
        forUnit
          ? `/dashboard/leases/create?unit=${forUnit}&tenant=${tenant.id}`
          : `/dashboard/tenants/${tenant.id}`,
        { replace: true },
      );
    },
  });

  const field = (name: keyof Values, hint?: string) => ({
    ...register(name),
    error: Boolean(errors[name]),
    helperText: errors[name]?.message ?? hint,
  });

  return (
    <>
      <PageHeader
        title="Add a tenant"
        description="Someone who rents, or will rent, from you."
        back={{ to: '/dashboard/tenants', label: 'Tenants' }}
      />
      <EntityForm
        onSubmit={(e) => void handleSubmit((v) => save.mutate(v))(e)}
        saving={save.isPending}
        error={save.error}
        submitLabel="Add tenant"
        cancelTo="/dashboard/tenants"
      >
        <TextField label="First name" required {...field('firstName')} />
        <TextField label="Last name" required {...field('lastName')} />
        <TextField
          label="Phone"
          type="tel"
          {...field('phone', 'A phone number or an email is needed')}
        />
        <TextField
          label="Email"
          type="email"
          {...field(
            'email',
            'We send an invitation here, so they can sign and pay on their phone',
          )}
        />
        <Accordion
          variant="outlined"
          disableGutters
          // Open when the problem is inside
          {...((errors.address || errors.idType || errors.idNumber) && {
            expanded: true,
          })}
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>Address and ID card (you can skip this)</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Stack spacing={2.5}>
              <TextField
                label="Address now"
                {...field('address', 'Where they live before moving in')}
              />
              <TextField
                label="ID card"
                select
                {...field('idType')}
                value={watch('idType')}
              >
                <MenuItem value="">None</MenuItem>
                {Object.entries(ID_TYPES).map(([value, label]) => (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                ))}
              </TextField>
              <TextField label="ID number" {...field('idNumber')} />
            </Stack>
          </AccordionDetails>
        </Accordion>
      </EntityForm>
    </>
  );
}
