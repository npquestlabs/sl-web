import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { z } from 'zod';
import { coreService } from '@repo/api/coreService';
import { EntityForm } from '@repo/ui/components/entity-form';
import { PageHeader } from '@repo/ui/components/page-header';
import {
  AddPhotos,
  ChosenPhotos,
  MAX_PHOTOS,
  uploadPhoto,
} from '@repo/ui/components/repair-photos';
import { EmptyState, ErrorState } from '@repo/ui/components/states';
import { plural } from '@repo/utils/format';
import { place, useMyLeases, type MyLease } from '~/components/my-leases';

const ReportSchema = z.object({
  unitId: z.string().min(1, 'Choose where it is'),
  description: z
    .string()
    .trim()
    .min(10, 'Say a little more about what is wrong'),
});
type Values = z.infer<typeof ReportSchema>;

export default function ReportProblemPage() {
  const asked = useSearchParams()[0].get('unit');
  const { data, error, refetch } = useMyLeases();
  // Two leases on the same unit, one after the other, are one home
  const homes = data && [
    ...new Map(
      data
        .filter((l) => (l.status ?? 'ACTIVE') === 'ACTIVE')
        .map((l) => [l.unit.id, l]),
    ).values(),
  ];

  let body = <Skeleton variant="rounded" height={320} sx={{ maxWidth: 640 }} />;
  if (homes?.length) {
    body = <ReportForm homes={homes} asked={asked} />;
  } else if (homes) {
    body = (
      <Paper variant="outlined">
        <EmptyState title="You can't report a problem now">
          You need a lease that has not ended. Speak to your landlord if
          something is broken.
        </EmptyState>
      </Paper>
    );
  } else if (error) {
    body = (
      <Paper variant="outlined">
        <ErrorState
          title="We couldn't open this form"
          message={error.message}
          onRetry={() => void refetch()}
        />
      </Paper>
    );
  }
  return (
    <>
      <PageHeader
        title="Report a problem"
        description="Tell your landlord what needs fixing. Photos help."
        back={{ to: '/dashboard/maintenance', label: 'Repairs' }}
      />
      {body}
    </>
  );
}

function ReportForm({
  homes,
  asked,
}: {
  homes: MyLease[];
  asked: string | null;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [photos, setPhotos] = useState<File[]>([]);
  const only = homes.length === 1 ? homes[0] : undefined;
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(ReportSchema),
    defaultValues: {
      unitId: (only ?? homes.find((l) => l.unit.id === asked))?.unit.id ?? '',
      description: '',
    },
  });

  const save = useMutation({
    mutationFn: async (v: Values) => {
      const made = await coreService.post<{ id: string }>(
        `/maintenance/units/${v.unitId}`,
        { description: v.description },
      );
      if (made.error) throw new Error(made.error);
      // Reported now. A photo that fails must not make them report it twice
      let failed = 0;
      for (const file of photos) {
        await uploadPhoto(made.id, file).catch(() => failed++);
      }
      return { id: made.id, failed };
    },
    onSuccess: async ({ id, failed }) => {
      await queryClient.invalidateQueries({ queryKey: ['maintenance'] });
      if (failed) {
        toast.error(
          `Your landlord has been told, but ${plural(failed, 'photo')} did not upload. You can add them again here.`,
          { duration: 10_000 },
        );
      } else toast.success('Reported. Your landlord has been told.');
      navigate(`/dashboard/maintenance/${id}`, { replace: true });
    },
  });

  return (
    <EntityForm
      onSubmit={(e) => void handleSubmit((v) => save.mutate(v))(e)}
      saving={save.isPending}
      error={save.error}
      submitLabel="Report it"
      cancelTo="/dashboard/maintenance"
    >
      {only ? (
        <Typography sx={{ fontWeight: 600 }}>{place(only)}</Typography>
      ) : (
        <Controller
          control={control}
          name="unitId"
          render={({ field }) => (
            <TextField
              select
              required
              label="Where is it?"
              {...field}
              error={Boolean(errors.unitId)}
              helperText={errors.unitId?.message}
            >
              {homes.map((l) => (
                <MenuItem key={l.unit.id} value={l.unit.id}>
                  {place(l)}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      )}
      <TextField
        label="What is wrong?"
        required
        multiline
        minRows={3}
        {...register('description')}
        error={Boolean(errors.description)}
        helperText={
          errors.description?.message ??
          'Like "The kitchen tap is leaking, even when it is closed"'
        }
      />
      <Stack spacing={1.5}>
        <ChosenPhotos
          files={photos}
          onRemove={(file) => setPhotos((all) => all.filter((f) => f !== file))}
        />
        <AddPhotos
          room={MAX_PHOTOS - photos.length}
          onPick={(files) => setPhotos((all) => [...all, ...files])}
        />
      </Stack>
    </EntityForm>
  );
}
