import { useEffect, type ReactNode } from 'react';
import { Box, Link as MuiLink, Paper, Typography } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { Link, Outlet } from 'react-router';
import type { Role } from './auth-form';
import { Brand } from './brand';

// Says which app this is: people with two roles do land on the wrong one
const TAGLINES: Record<Role, string> = {
  staff: 'For landlords and property managers',
  tenant: 'For tenants',
  vendor: 'For repair and service workers',
};

/** Logging in, signing up, resetting: one calm card, nothing else */
export function AuthLayout({
  role,
  store,
  children,
}: {
  role: Role;
  store: { getState: () => { clearUser: () => void } };
  children?: ReactNode;
}) {
  const queryClient = useQueryClient();

  // Whoever signs in next must not see the last person's details
  useEffect(() => {
    store.getState().clearUser();
    queryClient.clear();
  }, [queryClient, store]);

  return (
    <Box
      component="main"
      sx={{
        minHeight: '100dvh',
        bgcolor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: { sm: 'center' },
        px: 2,
        py: 4,
      }}
    >
      <MuiLink component={Link} to="/" underline="none">
        <Brand size={52} />
      </MuiLink>
      <Typography
        color="text.secondary"
        sx={{ mt: 0.5, mb: 3, textAlign: 'center' }}
      >
        {TAGLINES[role]}
      </Typography>
      <Paper
        variant="outlined"
        sx={{ width: '100%', maxWidth: 440, p: { xs: 2.5, sm: 4 } }}
      >
        {children ?? <Outlet />}
      </Paper>
    </Box>
  );
}
