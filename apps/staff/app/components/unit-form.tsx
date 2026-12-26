import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { InputAdornment, MenuItem, TextField } from '@mui/material';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { z } from 'zod';
import { coreService } from '@repo/api/coreService';
import { UnitType, type Paginated } from '@repo/types';
import { sentenceCase } from '@repo/utils/format';
import type { DetailedUnit, ListedComplex } from '~/types';
import { changedFields, EntityForm } from '@repo/ui/components/entity-form';

const UnitSchema = z.object({
  complexId: z.string().min(1, 'Choose the property this unit is in'),
  label: z
    .string()
    .trim()
    .min(1, 'Give the unit a name or number')
    .max(100, 'Use a shorter name'),
  type: z.enum(UnitType),
  rentAmount: z
    .string()
    .trim()
    .regex(/^(\d{1,9}(\.\d{1,2})?)?$/, 'Type the rent as a number, like 1500'),
  description: z.string().trim(),
});
type Values = z.infer<typeof UnitSchema>;

/** Add a unit, or change one */
export function UnitForm({
  unit,
  complexId = '',
}: {
  unit?: DetailedUnit;
  /** Already chosen, when adding from a property's page */
  complexId?: string;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: properties, error: loadError } = useQuery({
    queryKey: ['complexes', 'choices'],
    enabled: !unit,
    queryFn: async () => {
      const result = await coreService.get<Paginated<ListedComplex>>(
        '/complexes',
        { params: { limit: 200 } },
      );
      if (result.error) throw new Error(result.error);
      return result.data;
    },
  });

  // Compared with what is typed, so 1500.00 and 1500 count as the same
  const before = unit && {
    label: unit.label,
    type: unit.type,
    rentAmount: unit.rentAmount ? String(Number(unit.rentAmount)) : '',
    description: unit.description,
  };
  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(UnitSchema),
    defaultValues: {
      complexId: unit?.complex.id ?? complexId,
      label: before?.label ?? '',
      type: before?.type ?? UnitType.APARTMENT,
      rentAmount: before?.rentAmount ?? '',
      description: before?.description ?? '',
    },
  });

  const save = useMutation({
    mutationFn: async ({ complexId, ...values }: Values) => {
      const { rentAmount, ...changed } = changedFields(values, before);
      if (unit && rentAmount === '') {
        throw new Error('The rent cannot be empty. Type 0 if there is none.');
      }
      const body = {
        ...changed,
        ...(rentAmount && { rentAmount: Number(rentAmount) }),
        ...(!unit && { rentCurrency: 'GHS' }),
      };
      if (unit && Object.keys(body).length === 0) return unit.id;
      const result = unit
        ? await coreService.patch<object>(`/units/${unit.id}`, body)
        : await coreService.post<{ id: string }>(
            `/complexes/${complexId}/units`,
            body,
          );
      if (result.error) throw new Error(result.error);
      return unit?.id ?? (result as { id: string }).id;
    },
    onSuccess: async (id) => {
      await queryClient.invalidateQueries();
      toast.success(unit ? 'Changes saved.' : 'Unit added.');
      navigate(`/dashboard/properties/units/${id}`, { replace: true });
    },
  });

  const field = (name: keyof Values, hint?: string) => ({
    ...register(name),
    error: Boolean(errors[name]),
    helperText: errors[name]?.message ?? hint,
  });
  const backTo = unit
    ? `/dashboard/properties/units/${unit.id}`
    : complexId
      ? `/dashboard/properties/complexes/${complexId}`
      : '/dashboard/properties/units';

  return (
    <EntityForm
      onSubmit={(e) => void handleSubmit((v) => save.mutate(v))(e)}
      saving={save.isPending}
      error={save.error ?? loadError}
      submitLabel={unit ? 'Save changes' : 'Add unit'}
      cancelTo={backTo}
    >
      {!unit && (
        <TextField
          label="Property"
          select
          required
          disabled={!properties}
          {...field('complexId')}
          value={properties ? watch('complexId') : ''}
        >
          {(properties ?? []).map((p) => (
            <MenuItem key={p.id} value={p.id}>
              {p.name}, {p.cityName}
            </MenuItem>
          ))}
        </TextField>
      )}
      <TextField
        label="Unit name or number"
        required
        {...field('label', 'Like "Flat 1" or "Room 3B"')}
      />
      <TextField label="Type" select {...field('type')} value={watch('type')}>
        {Object.values(UnitType).map((type) => (
          <MenuItem key={type} value={type}>
            {sentenceCase(type)}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        label="Rent each month"
        {...field('rentAmount', 'You can change this for each tenant')}
        slotProps={{
          htmlInput: { inputMode: 'decimal' },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                {unit?.rentCurrency && unit.rentCurrency !== 'GHS'
                  ? unit.rentCurrency
                  : 'GH₵'}
              </InputAdornment>
            ),
          },
        }}
      />
      <TextField
        label="Description"
        multiline
        minRows={2}
        {...field('description', 'You can leave this empty')}
      />
    </EntityForm>
  );
}
