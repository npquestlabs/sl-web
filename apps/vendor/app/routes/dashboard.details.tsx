import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Paper, Skeleton, TextField, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { z } from 'zod';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { changedFields, EntityForm } from '@repo/ui/components/entity-form';
import { PageHeader } from '@repo/ui/components/page-header';
import { ErrorState } from '@repo/ui/components/states';
import { fullName } from '@repo/utils/format';

const DetailsSchema = z.object({
  phone: z.string().trim().min(7, 'Type your phone number, like 0241234567'),
  specialty: z
    .string()
    .trim()
    .min(2, 'Say what work you do, like plumbing')
    .max(255, 'This is too long'),
});
type Values = z.infer<typeof DetailsSchema>;

const KEY = ['me'];

/** How landlords reach this vendor, and what they call them for */
export default function DetailsPage() {
  const { data, error, refetch } = useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const result = await coreService.get<Schema<'User'>>('/users/me');
      if (result.error) throw new Error(result.error);
      return result;
    },
  });

  let body = <Skeleton variant="rounded" height={280} sx={{ maxWidth: 640 }} />;
  if (data?.vendor) body = <DetailsForm user={data} vendor={data.vendor} />;
  else if (error) {
    body = (
      <Paper variant="outlined">
        <ErrorState
          title="We couldn't load your details"
          message={error.message}
          onRetry={() => void refetch()}
        />
      </Paper>
    );
  }
  return (
    <>
      <PageHeader
        title="My details"
        description="Landlords use these to find you and call you."
      />
      {body}
    </>
  );
}

function DetailsForm({
  user,
  vendor,
}: {
  user: Schema<'User'>;
  vendor: Schema<'VendorProfile'>;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(DetailsSchema),
    defaultValues: {
      phone: vendor.phone ?? '',
      // What old sign-ups were given when they left it empty
      specialty: vendor.specialty === 'N/A' ? '' : (vendor.specialty ?? ''),
    },
  });
  const save = useMutation({
    mutationFn: async (v: Values) => {
      const changed = changedFields(v, vendor);
      if (Object.keys(changed).length === 0) return;
      const result = await coreService.patch<object>('/vendors/me', changed);
      if (result.error) throw new Error(result.error);
      await queryClient.invalidateQueries({ queryKey: KEY });
    },
    onSuccess: () => {
      toast.success('Saved.');
      navigate('/dashboard');
    },
  });
  return (
    <EntityForm
      onSubmit={(e) => void handleSubmit((v) => save.mutate(v))(e)}
      saving={save.isPending}
      error={save.error}
      submitLabel="Save"
      cancelTo="/dashboard"
    >
      <div>
        <Typography sx={{ fontWeight: 600 }}>{fullName(vendor)}</Typography>
        <Typography color="text.secondary">{user.email}</Typography>
      </div>
      <TextField
        label="Phone number"
        type="tel"
        autoComplete="tel"
        required
        {...register('phone')}
        error={Boolean(errors.phone)}
        helperText={errors.phone?.message}
      />
      <TextField
        label="What work do you do?"
        required
        {...register('specialty')}
        error={Boolean(errors.specialty)}
        helperText={errors.specialty?.message ?? 'Like "Plumbing"'}
      />
    </EntityForm>
  );
}
