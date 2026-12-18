import { Link } from '@mui/material';

/**
 * A development backend emails nobody, so it returns the invitation's token
 * instead. Never returned in production, so this shows nothing there.
 */
export function InviteLink({
  token,
  app = 'tenant',
}: {
  token?: string;
  app?: 'tenant' | 'vendor';
}) {
  if (!token || !import.meta.env.DEV) return null;
  return (
    <Link
      href={`http://localhost:${app === 'vendor' ? 3002 : 3001}/accept-invite?token=${encodeURIComponent(token)}`}
      target="_blank"
      rel="noreferrer"
      color="inherit"
    >
      Test mode: open the invitation
    </Link>
  );
}
