import { useState } from 'react';
import {
  Alert,
  Checkbox,
  FormControlLabel,
  TextField,
  Typography,
} from '@mui/material';
import { coreService } from '@repo/api/coreService';
import { ActionDialog } from './action-dialog';
import { CodeField } from './code-field';

type Code = { sentTo: string; expiresInMinutes: number; code?: string };

/**
 * Signing: say who you are and that you agree, then prove it with a code sent
 * to your email. The same for landlord and tenant.
 */
export function SignAgreement({
  leaseId,
  signer,
  onSigned,
  onClose,
}: {
  leaseId: string;
  /** As written in the agreement */
  signer: { firstName: string; lastName: string; address: string | null };
  onSigned: () => Promise<unknown> | void;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [sent, setSent] = useState<Code>();
  const [code, setCode] = useState('');
  const fullName = `${signer.firstName} ${signer.lastName}`;

  const sendCode = async () => {
    const result = await coreService.post<Code>(
      `/leases/${leaseId}/agreement/code`,
    );
    if (result.error) throw new Error(result.error);
    setSent(result);
  };

  if (!sent) {
    return (
      <ActionDialog
        key="who"
        title="Sign the agreement"
        confirmLabel="Continue"
        onClose={onClose}
        keepOpen
        onConfirm={sendCode}
      >
        <TextField
          label="Your full name"
          helperText={`Type it as it is in the agreement: ${fullName}`}
          autoComplete="name"
          autoFocus
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {!signer.address && (
          <TextField
            label="Your home address"
            helperText="The agreement needs it"
            autoComplete="street-address"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            slotProps={{ htmlInput: { minLength: 3 } }}
          />
        )}
        <FormControlLabel
          control={
            <Checkbox
              required
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
          }
          label="I have read the agreement and I agree to it"
        />
      </ActionDialog>
    );
  }

  return (
    <ActionDialog
      key="code"
      title="Type the code to sign"
      confirmLabel="Sign"
      onClose={onClose}
      onConfirm={async () => {
        const result = await coreService.post<object>(
          `/leases/${leaseId}/agreement/sign`,
          {
            code,
            typedName: name,
            consent: true,
            ...(address && { address }),
          },
          // Making the signed copy takes a moment
          { timeout: 60_000 },
        );
        if (result.error) throw new Error(result.error);
        await onSigned();
      }}
    >
      <Typography>
        We sent a 6-digit code to {sent.sentTo}. It works for{' '}
        {sent.expiresInMinutes} minutes.
      </Typography>
      {sent.code && (
        <Alert severity="info">Test mode: your code is {sent.code}</Alert>
      )}
      <CodeField value={code} onChange={setCode} />
    </ActionDialog>
  );
}
