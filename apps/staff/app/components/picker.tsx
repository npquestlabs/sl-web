import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Autocomplete, TextField, Typography } from '@mui/material';
import { coreService } from '@repo/api/coreService';
import type { Paginated } from '@repo/types';
import { useDebounce } from '@repo/hooks/useDebounce';

/** Choose one from a long list by typing part of its name. Searches the server */
export function Picker<T extends { id: string }>({
  path,
  label,
  value,
  onChange,
  name,
  hint,
  error,
  helperText,
}: {
  path: '/units' | '/tenants' | '/vendors';
  label: string;
  value: T | null;
  onChange: (value: T | null) => void;
  name: (option: T) => string;
  /** Tells apart two with the same name */
  hint: (option: T) => string;
  error?: boolean;
  helperText?: string;
}) {
  const [typed, setTyped] = useState('');
  const filter = useDebounce(typed, 300);
  const {
    data,
    isFetching,
    error: loadError,
  } = useQuery({
    queryKey: [path.slice(1), 'choices', filter],
    queryFn: async () => {
      const result = await coreService.get<Paginated<T>>(path, {
        params: { limit: 20, filter: filter || undefined },
      });
      if (result.error) throw new Error(result.error);
      return result.data;
    },
  });

  return (
    <Autocomplete
      options={data ?? []}
      value={value}
      onChange={(_e, option) => {
        setTyped('');
        onChange(option);
      }}
      // Only what a person types is a search, not the name filled in after
      onInputChange={(_e, text, reason) => {
        if (reason === 'input') setTyped(text);
      }}
      getOptionLabel={name}
      getOptionKey={(o) => o.id}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      filterOptions={(all) => all} // the server already did
      loading={isFetching}
      noOptionsText="Nothing found"
      renderOption={({ key, ...props }, option) => (
        <li key={key} {...props}>
          <div>
            <Typography>{name(option)}</Typography>
            <Typography variant="body2" color="text.secondary">
              {hint(option)}
            </Typography>
          </div>
        </li>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          required
          error={error || Boolean(loadError)}
          helperText={loadError?.message ?? helperText}
        />
      )}
    />
  );
}
