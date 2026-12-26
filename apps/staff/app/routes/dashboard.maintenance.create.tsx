import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Paper, Skeleton, Stack, TextField } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { z } from 'zod';
import { coreService } from '@repo/api/coreService';
import { PageHeader } from '@repo/ui/components/page-header';
import {
  AddPhotos,
  ChosenPhotos,
  MAX_PHOTOS,
  uploadPhoto,
} from '@repo/ui/components/repair-photos';
import { ErrorState } from '@repo/ui/components/states';
import { plural } from '@repo/utils/format';
import { EntityForm } from '@repo/ui/components/entity-form';
import { Picker } from '~/components/picker';

type Unit = { id: string; label: string; complex: { name: string } };

const RepairSchema = z.object({
  unit: z.custom<Unit | null>().refine((u) => u, 'Choose the unit'),
  description: z
    .string()
    .trim()
    .min(10, 'Say a little more about what is wrong'),
});
type Values = { unit: Unit | null; description: string };

export default function ReportProblemPage() {
  // Came from a unit: that part is already filled in
  const unitId = useSearchParams()[0].get('unit');
  const { data, error, refetch } = useQuery({
    queryKey: ['maintenance', 'new', unitId],
    queryFn: async () => {
      if (!unitId) return { unit: null };
      const unit = await coreService.get<Unit>(`/units/${unitId}`);
      if (unit.error) throw new Error(unit.error);
      return { unit };
    },
  });

  let body = <Skeleton variant="rounded" height={320} sx={{ maxWidth: 640 }} />;
  if (data) body = <ReportForm unit={data.unit} />;
  else if (error) {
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
        description="Something that needs fixing. Next, you choose who fixes it."
        back={{ to: '/dashboard/maintenance', label: 'Repairs' }}
      />
      {body}
    </>
  );
}

function ReportForm({ unit }: { unit: Unit | null }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [photos, setPhotos] = useState<File[]>([]);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(RepairSchema),
    defaultValues: { unit, description: '' },
  });

  const save = useMutation({
    mutationFn: async (v: Values) => {
      const made = await coreService.post<{ id: string }>(
        `/maintenance/units/${v.unit!.id}`,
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
      await queryClient.invalidateQueries();
      if (failed) {
        toast.error(
          `The problem was reported, but ${plural(failed, 'photo')} did not upload. You can add them again here.`,
          { duration: 10_000 },
        );
      } else toast.success('Problem reported.');
      navigate(`/dashboard/maintenance/${id}`, { replace: true });
    },
  });

  return (
    <EntityForm
      onSubmit={(e) => void handleSubmit((v) => save.mutate(v))(e)}
      saving={save.isPending}
      error={save.error}
      submitLabel="Report it"
      cancelTo={
        unit
          ? `/dashboard/properties/units/${unit.id}`
          : '/dashboard/maintenance'
      }
    >
      <Controller
        control={control}
        name="unit"
        render={({ field: f }) => (
          <Picker<Unit>
            path="/units"
            label="Where is it?"
            value={f.value}
            onChange={f.onChange}
            name={(u) => `${u.label}, ${u.complex.name}`}
            hint={() => ''}
            error={Boolean(errors.unit)}
            helperText={errors.unit?.message ?? 'Type the name of the unit'}
          />
        )}
      />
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
