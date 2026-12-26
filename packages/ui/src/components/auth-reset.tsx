import { useEffect, useRef, useState } from 'react';
import { Box, Button, CircularProgress, TextField } from '@mui/material';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { coreService } from '@repo/api/coreService';
import { AuthForm, AuthSwitch } from './auth-form';
import { NewPasswordField } from './auth-signup';
import { EmptyState } from './states';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <EmptyState
        title="Check your email"
        action={
          <Button component={Link} to="/login" variant="contained">
            Back to log in
          </Button>
        }
      >
        {`If ${email} has an account, we sent it a link to choose a new password. The link works for 15 minutes.`}
      </EmptyState>
    );
  }
  return (
    <AuthForm
      title="Forgot your password?"
      intro="Type your email. We will send you a link to choose a new one."
      submitLabel="Send me a link"
      onSubmit={async () => {
        const result = await coreService.post<object>('/auth/forgot-password', {
          email: email.trim(),
        });
        if (result.error) throw new Error(result.error);
        setSent(true);
      }}
      footer={<AuthSwitch to="/login" label="Back to log in" />}
    >
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
    </AuthForm>
  );
}

/** Opened from the emailed link, which signs them in and works once */
export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('verification');
  const [password, setPassword] = useState('');
  const [state, setState] = useState<'checking' | 'ready' | 'bad'>('checking');
  const [problem, setProblem] = useState<string>();
  const started = useRef(false);

  useEffect(() => {
    // Development runs effects twice, and a second try would find it used up
    if (started.current) return;
    started.current = true;
    if (!token) return setState('bad');
    coreService.post<object>('/auth/verifications/use', { token }).then(
      (result) => {
        setProblem(result.error);
        setState(result.error ? 'bad' : 'ready');
      },
      (e: Error) => {
        setProblem(e.message);
        setState('bad');
      },
    );
  }, [token]);

  if (state === 'checking') {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
        <CircularProgress aria-label="Checking your link" />
      </Box>
    );
  }
  if (state === 'bad') {
    return (
      <EmptyState
        title="This link doesn't work"
        action={
          <Button component={Link} to="/forgot-password" variant="contained">
            Get a new link
          </Button>
        }
      >
        {problem ?? 'It may be old or already used.'}
      </EmptyState>
    );
  }
  return (
    <AuthForm
      title="Choose a new password"
      submitLabel="Save password"
      onSubmit={async () => {
        const result = await coreService.post<object>('/auth/reset-password', {
          password,
        });
        if (result.error) throw new Error(result.error);
        toast.success('Your new password is saved.');
        navigate('/dashboard', { replace: true });
      }}
    >
      <NewPasswordField value={password} onChange={setPassword} />
    </AuthForm>
  );
}
