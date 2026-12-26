import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { MenuItem, TextField } from '@mui/material';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { z } from 'zod';
import { coreService } from '@repo/api/coreService';
import { changedFields, EntityForm } from '@repo/ui/components/entity-form';

const COUNTRIES = [
  ['GHA', 'Ghana'],
  ['BEN', 'Benin'],
  ['BFA', 'Burkina Faso'],
  ['CIV', "Côte d'Ivoire"],
  ['NGA', 'Nigeria'],
  ['TGO', 'Togo'],
] as const;

const PropertySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Give the property a name')
    .max(50, 'Use a shorter name (50 letters at most)'),
  address: z
    .string()
    .trim()
    .max(100, 'Use a shorter address (100 letters at most)'),
  cityName: z
    .string()
    .trim()
    .min(1, 'Which town or city is it in?')
    .max(50, 'Use a shorter name'),
  countryCode: z.string(),
  notes: z.string().trim().max(500, 'Use 500 letters at most'),
});
type Values = z.infer<typeof PropertySchema>;

type Saved = { id: string } & {
  [K in keyof Values]: string | null;
};

/** Add a property, or change one */
export function PropertyForm({ property }: { property?: Saved }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(PropertySchema),
    defaultValues: {
      name: property?.name ?? '',
      address: property?.address ?? '',
      cityName: property?.cityName ?? '',
      countryCode: property?.countryCode ?? 'GHA',
      notes: property?.notes ?? '',
    },
  });

  const save = useMutation({
    mutationFn: async (values: Values) => {
      const body = changedFields(values, property);
      if (property && Object.keys(body).length === 0) return property.id;
      const result = property
        ? await coreService.patch<object>(`/complexes/${property.id}`, body)
        : await coreService.post<{ id: string }>('/complexes', body);
      if (result.error) throw new Error(result.error);
      return property?.id ?? (result as { id: string }).id;
    },
    onSuccess: async (id) => {
      await queryClient.invalidateQueries();
      toast.success(property ? 'Changes saved.' : 'Property added.');
      navigate(`/dashboard/properties/complexes/${id}`, { replace: true });
    },
  });

  const field = (name: keyof Values, hint?: string) => ({
    ...register(name),
    error: Boolean(errors[name]),
    helperText: errors[name]?.message ?? hint,
  });
  const known = COUNTRIES.some(([code]) => code === property?.countryCode);

  return (
    <EntityForm
      onSubmit={(e) => void handleSubmit((v) => save.mutate(v))(e)}
      saving={save.isPending}
      error={save.error}
      submitLabel={property ? 'Save changes' : 'Add property'}
      cancelTo={
        property
          ? `/dashboard/properties/complexes/${property.id}`
          : '/dashboard/properties/complexes'
      }
    >
      <TextField
        label="Property name"
        required
        {...field('name', 'What you call it, like "Adom Court"')}
      />
      <TextField
        label="Street address"
        autoComplete="off"
        {...field('address', 'You can leave this empty')}
      />
      <TextField label="Town or city" required {...field('cityName')} />
      <TextField
        label="Country"
        select
        defaultValue={property?.countryCode ?? 'GHA'}
        {...field('countryCode')}
      >
        {COUNTRIES.map(([code, name]) => (
          <MenuItem key={code} value={code}>
            {name}
          </MenuItem>
        ))}
        {property?.countryCode && !known && (
          <MenuItem value={property.countryCode}>
            {property.countryCode}
          </MenuItem>
        )}
      </TextField>
      <TextField
        label="Notes"
        multiline
        minRows={2}
        {...field('notes', 'Only you and your team see these')}
      />
    </EntityForm>
  );
}
