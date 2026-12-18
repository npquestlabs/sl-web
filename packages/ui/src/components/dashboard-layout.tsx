import { useEffect } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { Outlet, redirect, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { coreService } from '@repo/api/coreService';
import type { GenericUser } from '@repo/types';
import type { AuthState } from '@repo/utils/auth';
import { AppShell, type NavItem } from './app-shell';

type Store<T extends GenericUser> = { getState: () => AuthState<T> };

/** The signed-in user, or off to log in. For a layout's clientLoader */
export async function requireUser<T extends GenericUser>(
  store: Store<T>,
  request: Request,
) {
  const { user, refetch } = store.getState();
  const found = user ?? (await refetch());
  if (found) return found;

  // Still signed in, so it's the connection: don't make them log in again
  if (coreService.hasTokens()) {
    throw new Response(null, {
      status: 503,
      statusText:
        "We couldn't reach Smart Landlord. Check your internet connection, then try again.",
    });
  }
  // Back to the page they wanted (from an email, say) once logged in
  const { pathname, search } = new URL(request.url);
  if (pathname === '/dashboard') return redirect('/login');
  return redirect(`/login?next=${encodeURIComponent(pathname + search)}`);
}

export function PageLoading() {
  return (
    <Box sx={{ display: 'grid', placeItems: 'center', height: '100dvh' }}>
      <CircularProgress aria-label="Loading" />
    </Box>
  );
}

/**
 * Frame, log out, and what happens when the session ends. The login page
 * (AuthLayout) clears the last person's data: doing it here would pull it out
 * from under the page still on screen.
 */
export function DashboardLayout<T extends GenericUser>({
  store,
  user,
  nav,
}: {
  store: Store<T>;
  user: T;
  nav: NavItem[];
}) {
  const navigate = useNavigate();

  useEffect(
    () =>
      coreService.onSessionEnd(() => {
        toast.error('You have been signed out. Please log in again.');
        navigate('/login');
      }),
    [navigate],
  );

  return (
    <AppShell
      nav={nav}
      user={user}
      onLogout={() => {
        store.getState().logout();
        navigate('/login');
      }}
    >
      <Outlet />
    </AppShell>
  );
}
