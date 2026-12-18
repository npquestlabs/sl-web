import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { TextField } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { z } from 'zod';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { PageHeader } from '@repo/ui/components/page-header';
import { fullName } from '@repo/utils/format';
import { changedFields, EntityForm } from '@repo/ui/components/entity-form';
import { InviteLink } from '~/components/invite-link';

const VendorSchema = z
  .object({
    firstName: z.string().trim().min(1, 'Type their first name').max(255),
    lastName: z.string().trim().min(1, 'Type their last name').max(255),
    specialty: z
      .string()
      .trim()
      .max(255, 'Use fewer words')
      .refine((s) => s.length !== 1, 'Type the kind of work, like plumbing'),
    phone: z
      .string()
      .trim()
      .regex(/^(\+?[\d\s-]{7,20})?$/, 'Type a phone number, like 024 400 0000'),
    email: z.union([
      z.literal(''),
      z.email('Check the email address. It should look like name@example.com'),
    ]),
  })
  .refine((v) => v.phone || v.email, {
    path: ['phone'],
    message: 'Add a phone number or an email',
  });
type Values = z.infer<typeof VendorSchema>;

export default function AddVendorPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // Came from a repair: go back to it, ready to send them
  const repair = useSearchParams()[0].get('repair');
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(VendorSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      specialty: '',
      phone: '',
      email: '',
    },
  });

  const save = useMutation({
    mutationFn: async (values: Values) => {
      const result = await coreService.post<Schema<'AddVendorResult'>>(
        '/vendors',
        changedFields(values),
      );
      if (result.error) throw new Error(result.error);
      return result;
    },
    onSuccess: async ({ vendor, created, invited, inviteToken }) => {
      await queryClient.invalidateQueries({ queryKey: ['vendors'] });
      if (!created) {
        toast.success(
          `${fullName(vendor)} already uses Smart Landlord with this email, so we added them to your vendors.`,
          { duration: 10_000 },
        );
      } else {
        toast.success(
          invited
            ? `Vendor added. We emailed an invitation to ${vendor.email}.`
            : 'Vendor added.',
          { description: <InviteLink token={inviteToken} app="vendor" /> },
        );
      }
      navigate(
        repair
          ? `/dashboard/maintenance/${repair}`
          : `/dashboard/vendors/${vendor.id}`,
        { replace: true, state: repair ? { vendor } : null },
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
        title="Add a vendor"
        description="Somebody who fixes things for you."
        back={
          repair
            ? { to: `/dashboard/maintenance/${repair}`, label: 'The repair' }
            : { to: '/dashboard/vendors', label: 'Vendors' }
        }
      />
      <EntityForm
        onSubmit={(e) => void handleSubmit((v) => save.mutate(v))(e)}
        saving={save.isPending}
        error={save.error}
        submitLabel="Add vendor"
        cancelTo={
          repair ? `/dashboard/maintenance/${repair}` : '/dashboard/vendors'
        }
      >
        <TextField label="First name" required {...field('firstName')} />
        <TextField label="Last name" required {...field('lastName')} />
        <TextField
          label="What work do they do?"
          {...field('specialty', 'Like plumbing, electrical or cleaning')}
        />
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
            'We tell them about new repairs here, so they can choose a day',
          )}
        />
      </EntityForm>
    </>
  );
}
