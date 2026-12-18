import { useState } from 'react';
import { Alert, Button, Stack, TextField } from '@mui/material';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { AuthForm, AuthSwitch, GoogleButton, type Role } from './auth-form';
import { CodeField } from './code-field';
import { PasswordField } from './password-field';

export const MIN_PASSWORD = 6;

/** Creates an account of this app's kind: landlord, tenant or vendor */
export function SignupPage({ role }: { role: Role }) {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<'details' | 'code'>('details');
  const [code, setCode] = useState('');
  // Only a development backend sends the code back, since it emails nobody
  const [devCode, setDevCode] = useState<string>();

  const user = {
    email: email.trim(),
    password,
    [role]: { firstName: firstName.trim(), lastName: lastName.trim() },
  };

  const sendCode = async (route: string) => {
    const result = await coreService.post<
      Schema<'MessageResponse'> & { otp?: string }
    >(route, { email: user.email, user });
    if (result.error) throw new Error(result.error);
    setDevCode(result.otp);
  };

  if (step === 'code') {
    return (
      <AuthForm
        key="code"
        title="Check your email"
        intro={`We sent a 6-digit code to ${user.email}. Type it here to finish.`}
        submitLabel="Create my account"
        onSubmit={async () => {
          const result = await coreService.post<object>(
            '/auth/register/stage-two',
            { otp: code, user },
          );
          if (result.error) throw new Error(result.error);
          navigate('/dashboard');
        }}
        footer={
          <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
            <Button onClick={() => setStep('details')}>Change details</Button>
            <Button
              onClick={() =>
                void sendCode('/auth/register/resend-verification').then(
                  () => toast.success('We sent you a new code.'),
                  (e: Error) => toast.error(e.message),
                )
              }
            >
              Send a new code
            </Button>
          </Stack>
        }
      >
        {devCode && (
          <Alert severity="info">Test mode: your code is {devCode}</Alert>
        )}
        <CodeField value={code} onChange={setCode} />
      </AuthForm>
    );
  }

  return (
    <AuthForm
      key="details"
      title="Create an account"
      submitLabel="Continue"
      onSubmit={async () => {
        await sendCode('/auth/register/stage-one');
        setCode('');
        setStep('code');
      }}
      footer={
        <>
          <GoogleButton />
          <AuthSwitch
            question="Already have an account?"
            to="/login"
            label="Log in"
          />
        </>
      }
    >
      <TextField
        label="First name"
        autoComplete="given-name"
        required
        value={firstName}
        onChange={(e) => setFirstName(e.target.value)}
      />
      <TextField
        label="Last name"
        autoComplete="family-name"
        required
        value={lastName}
        onChange={(e) => setLastName(e.target.value)}
      />
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <NewPasswordField value={password} onChange={setPassword} />
    </AuthForm>
  );
}

/** Choosing a password: the rule is visible before it is broken */
export function NewPasswordField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const short = value.length > 0 && value.length < MIN_PASSWORD;
  return (
    <PasswordField
      label="Choose a password"
      autoComplete="new-password"
      required
      value={value}
      error={short}
      helperText={`At least ${MIN_PASSWORD} characters`}
      onChange={(e) => {
        const input = e.target as HTMLInputElement;
        input.setCustomValidity(
          input.value.length < MIN_PASSWORD
            ? `Use at least ${MIN_PASSWORD} characters`
            : '',
        );
        onChange(input.value);
      }}
    />
  );
}
