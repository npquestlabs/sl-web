import { useState } from 'react';
import { Box, Link as MuiLink, TextField } from '@mui/material';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { coreService } from '@repo/api/coreService';
import { AuthForm, AuthSwitch, GoogleButton } from './auth-form';
import { PasswordField } from './password-field';

export function LoginPage() {
  const navigate = useNavigate();
  const next = useSearchParams()[0].get('next');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <AuthForm
      title="Log in"
      submitLabel="Log in"
      onSubmit={async () => {
        const result = await coreService.post<object>('/auth/login', {
          email: email.trim(),
          password,
        });
        if (result.error) throw new Error(result.error);
        // Only our own pages: a link must not send people elsewhere
        navigate(next?.startsWith('/dashboard/') ? next : '/dashboard');
      }}
      footer={
        <>
          <GoogleButton />
          <AuthSwitch
            question="New here?"
            to="/signup"
            label="Create an account"
          />
        </>
      }
    >
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Box>
        <PasswordField
          label="Password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <MuiLink
          component={Link}
          to="/forgot-password"
          sx={{ display: 'inline-flex', alignItems: 'center', minHeight: 44 }}
        >
          Forgot your password?
        </MuiLink>
      </Box>
    </AuthForm>
  );
}
