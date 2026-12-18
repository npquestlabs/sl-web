import type { ReactNode } from 'react';
import { Paper, Stack, Typography } from '@mui/material';

/** What has to happen next on this page, in one box that stands out */
export function NextStep({
  title,
  text,
  actions,
}: {
  title: string;
  text: string;
  /** The main button first */
  actions?: ReactNode;
}) {
  return (
    <Paper
      variant="outlined"
      component="section"
      aria-live="polite"
      sx={{
        p: { xs: 2, sm: 3 },
        mb: 4,
        borderColor: 'primary.main',
        borderWidth: 2,
      }}
    >
      <Typography component="h2" variant="h5">
        {title}
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: 640 }}>
        {text}
      </Typography>
      {actions && (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ mt: 2 }}
        >
          {actions}
        </Stack>
      )}
    </Paper>
  );
}
