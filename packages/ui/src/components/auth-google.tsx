import { useEffect, useRef, useState } from 'react';
import { Box, Button, CircularProgress } from '@mui/material';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { coreService } from '@repo/api/coreService';
import type { GoogleAuthResponse } from '@repo/types';
import { AuthForm, AuthSwitch } from './auth-form';
import { EmptyState } from './states';

/** Where Google sends people back to */
export function GoogleAuthPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const code = params.get('code');
  const [newUser, setNewUser] = useState<GoogleAuthResponse>();
  const [problem, setProblem] = useState<string>();
  const started = useRef(false);

  useEffect(() => {
    // Development runs effects twice, and Google's code works once
    if (started.current) return;
    started.current = true;
    if (!code) return setProblem('Google did not finish signing you in.');
    coreService
      .post<Partial<GoogleAuthResponse>>('/auth/google', { token: code })
      .then(
        (result) => {
          if (result.error) setProblem(result.error);
          else if (result.completionToken) {
            setNewUser(result as GoogleAuthResponse);
          } else navigate('/dashboard', { replace: true });
        },
        (e: Error) => setProblem(e.message),
      );
  }, [code, navigate]);

  if (problem) {
    return (
      <EmptyState
        title="Google sign-in didn't work"
        action={
          <Button component={Link} to="/login" variant="contained">
            Back to log in
          </Button>
        }
      >
        {problem}
      </EmptyState>
    );
  }
  if (!newUser) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 6 }}>
        <CircularProgress aria-label="Signing you in" />
      </Box>
    );
  }
  const { firstName, lastName, email } = newUser.userPreview;
  return (
    <AuthForm
      title={`Welcome, ${firstName}`}
      intro={`We will create an account for ${firstName} ${lastName} (${email}).`}
      submitLabel="Create my account"
      onSubmit={async () => {
        const result = await coreService.post<object>('/auth/google/register', {
          token: newUser.completionToken,
        });
        if (result.error) throw new Error(result.error);
        navigate('/dashboard', { replace: true });
      }}
      footer={<AuthSwitch to="/login" label="Use a different account" />}
    >
      {null}
    </AuthForm>
  );
}
