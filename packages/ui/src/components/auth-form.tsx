import { useState, type FormEvent, type ReactNode } from 'react';
import {
  Alert,
  Button,
  Divider,
  Link as MuiLink,
  Stack,
  Typography,
} from '@mui/material';
import { Link } from 'react-router';

export type Role = 'staff' | 'tenant' | 'vendor';

/**
 * One short form: title, fields, one button. Shows the problem right above the
 * button, where the person is looking, and keeps everything they typed.
 */
export function AuthForm({
  title,
  intro,
  submitLabel,
  onSubmit,
  children,
  footer,
}: {
  title: string;
  intro?: ReactNode;
  submitLabel: string;
  /** Throws an Error with a message for the person if it didn't work */
  onSubmit: () => Promise<void>;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await onSubmit();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Something went wrong. Try again.',
      );
    }
    setBusy(false);
  };

  return (
    <Stack component="form" onSubmit={(e) => void submit(e)} spacing={2.5}>
      <title>{`${title} | Smart Landlord`}</title>
      <div>
        <Typography component="h1" variant="h4">
          {title}
        </Typography>
        {intro && (
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {intro}
          </Typography>
        )}
      </div>
      {children}
      {error && <Alert severity="error">{error}</Alert>}
      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        loading={busy}
      >
        {submitLabel}
      </Button>
      {footer}
    </Stack>
  );
}

/** "No account yet? Create one" */
export function AuthSwitch({
  question,
  to,
  label,
}: {
  question?: string;
  to: string;
  label: string;
}) {
  return (
    <Typography sx={{ textAlign: 'center' }} color="text.secondary">
      {question}{' '}
      <MuiLink component={Link} to={to}>
        {label}
      </MuiLink>
    </Typography>
  );
}

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

/** Only where Google sign-in is set up: a button that can't work is worse than none */
export function GoogleButton() {
  if (!GOOGLE_CLIENT_ID) return null;
  const go = () => {
    const query = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: `${window.location.origin}/google-auth`,
      response_type: 'code',
      scope: 'openid email profile',
    });
    window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${query}`;
  };
  return (
    <>
      <Divider>or</Divider>
      <Button variant="outlined" size="large" fullWidth onClick={go}>
        Continue with Google
      </Button>
    </>
  );
}
