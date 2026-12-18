import type { ReactNode } from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';

/** A titled block on a page */
export function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Box component="section" sx={{ mb: 4 }}>
      <Stack
        direction="row"
        sx={{
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          minHeight: 44,
          mb: 1,
        }}
      >
        <Typography component="h2" variant="h5">
          {title}
        </Typography>
        {action}
      </Stack>
      {children}
    </Box>
  );
}

/** Facts about one thing: label and value, side by side or stacked on a phone */
export function Facts({
  items,
}: {
  items: { label: string; value: ReactNode }[];
}) {
  return (
    <Paper variant="outlined" component="dl" sx={{ m: 0, px: 2 }}>
      {items.map(({ label, value }) => (
        <Box
          key={label}
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '200px 1fr' },
            py: 1.5,
            borderBottom: 1,
            borderColor: 'divider',
            '&:last-child': { borderBottom: 0 },
          }}
        >
          <Typography component="dt" color="text.secondary">
            {label}
          </Typography>
          <Typography
            component="dd"
            color={value ? 'text.primary' : 'text.secondary'}
            sx={{ m: 0, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}
          >
            {value || 'Not added'}
          </Typography>
        </Box>
      ))}
    </Paper>
  );
}
