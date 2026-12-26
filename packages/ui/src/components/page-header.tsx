import type { ReactNode } from 'react';
import { Box, Link as MuiLink, Stack, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Link } from 'react-router';

type Props = {
  title: string;
  description?: ReactNode;
  /** Where "back" goes. A fixed place, so it works from a shared link too */
  back?: { to: string; label: string };
  /** The one main thing to do on this page */
  action?: ReactNode;
};

/** The top of every page: where am I, how do I get back, what can I do */
export function PageHeader({ title, description, back, action }: Props) {
  return (
    <Box component="header" sx={{ mb: 3 }}>
      <title>{`${title} | Smart Landlord`}</title>
      {back && (
        <MuiLink
          component={Link}
          to={back.to}
          underline="hover"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.75,
            minHeight: 44,
          }}
        >
          <ArrowBackIcon fontSize="small" />
          {back.label}
        </MuiLink>
      )}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
          gap: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="h1"
            variant="h4"
            sx={{ overflowWrap: 'anywhere' }}
          >
            {title}
          </Typography>
          {description && (
            <Typography component="div" color="text.secondary" sx={{ mt: 0.5 }}>
              {description}
            </Typography>
          )}
        </Box>
        {action && <Box sx={{ flexShrink: 0, display: 'grid' }}>{action}</Box>}
      </Stack>
    </Box>
  );
}
