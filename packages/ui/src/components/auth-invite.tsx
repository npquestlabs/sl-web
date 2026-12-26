import { useState } from 'react';
import { Button } from '@mui/material';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { coreService } from '@repo/api/coreService';
import { AuthForm, AuthSwitch } from './auth-form';
import { NewPasswordField } from './auth-signup';
import { EmptyState } from './states';

/** Opened from a landlord's invitation: choose a password and you are in */
export function AcceptInvitePage({ role }: { role: 'tenant' | 'vendor' }) {
  const navigate = useNavigate();
  const token = useSearchParams()[0].get('token');
  const [password, setPassword] = useState('');

  if (!token) {
    return (
      <EmptyState
        title="This link doesn't work"
        action={
          <Button component={Link} to="/login" variant="contained">
            Go to log in
          </Button>
        }
      >
        Open the link in your invitation again, or ask your landlord to send a
        new one.
      </EmptyState>
    );
  }
  return (
    <AuthForm
      title="You are invited"
      intro="Your landlord added you to Smart Landlord. Choose a password to open your account."
      submitLabel="Open my account"
      onSubmit={async () => {
        const result = await coreService.post<object>(
          `/auth/${role}-invites/accept`,
          { token, password },
        );
        if (result.error) throw new Error(result.error);
        navigate('/dashboard', { replace: true });
      }}
      footer={
        <AuthSwitch question="Already opened it?" to="/login" label="Log in" />
      }
    >
      <NewPasswordField value={password} onChange={setPassword} />
    </AuthForm>
  );
}
