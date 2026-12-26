import type { FormEventHandler, ReactNode } from 'react';
import { Alert, Button, Paper, Stack } from '@mui/material';
import { Link } from 'react-router';

/** A form for adding or changing one thing: fields, problem, save, cancel */
export function EntityForm({
  onSubmit,
  saving,
  error,
  submitLabel,
  cancelTo,
  children,
}: {
  onSubmit: FormEventHandler;
  saving: boolean;
  error: Error | null;
  submitLabel: string;
  cancelTo: string;
  children: ReactNode;
}) {
  return (
    <Paper
      variant="outlined"
      component="form"
      noValidate
      onSubmit={onSubmit}
      sx={{ p: { xs: 2, sm: 3 }, maxWidth: 640 }}
    >
      <Stack spacing={2.5}>
        {children}
        {error && <Alert severity="error">{error.message}</Alert>}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <Button type="submit" variant="contained" loading={saving}>
            {submitLabel}
          </Button>
          <Button component={Link} to={cancelTo} disabled={saving}>
            Cancel
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}

/** Adding: leave out empty boxes. Changing: send only what is different */
export function changedFields<T extends Record<string, unknown>>(
  values: T,
  before?: Record<string, unknown>,
): Partial<T> {
  return Object.fromEntries(
    Object.entries(values).filter(([key, value]) =>
      before
        ? (value ?? '') !== (before[key] ?? '')
        : value !== '' && value !== undefined,
    ),
  ) as Partial<T>;
}
