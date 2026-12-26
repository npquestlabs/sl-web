import { useRef, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Skeleton, Typography } from '@mui/material';
import { toast } from 'sonner';
import { coreService } from '@repo/api/coreService';
import type { Agreement, Schema } from '@repo/api/types';
import { ActionDialog } from '@repo/ui/components/action-dialog';
import { NextStep } from '@repo/ui/components/next-step';
import { SignAgreement } from '@repo/ui/components/sign-agreement';
import { useAuthStore } from '~/store/auth';
import { InviteNotice } from './invite-notice';

// How the backend records why a sent lease was withdrawn
const CHANGES = 'Changes requested by the tenant: ';

/**
 * A lease nobody has signed yet: the one thing to do now to get it signed.
 * Online, the tenant signs first and then the landlord. On paper, the landlord
 * uploads a photo or scan of the signed copy.
 */
export function LeaseNextStep({ lease }: { lease: Schema<'LeaseDetail'> }) {
  const queryClient = useQueryClient();
  const me = useAuthStore((s) => s.user?.id);
  const [dialog, setDialog] = useState<'send' | 'sign' | 'paper'>();
  const { data, error } = useQuery({
    queryKey: ['leases', 'signing', lease.id],
    // The tenant signs on another device: notice without a reload
    refetchInterval: 30_000,
    queryFn: async () => {
      const [agreements, tenant] = await Promise.all([
        coreService.get<Agreement[]>(`/leases/${lease.id}/agreements`),
        coreService.get<Schema<'TenantDetail'>>(`/tenants/${lease.tenantId}`),
      ]);
      const problem = agreements.error ?? tenant.error;
      if (problem) throw new Error(problem);
      return { latest: agreements[0], tenant };
    },
  });
  const refresh = () => queryClient.invalidateQueries();
  const close = () => setDialog(undefined);
  const first = lease.tenant.firstName;

  if (error && !data) {
    return (
      <Alert severity="error" sx={{ mb: 4 }}>
        {error.message}
      </Alert>
    );
  }
  if (!data) return <Skeleton variant="rounded" height={170} sx={{ mb: 4 }} />;

  const { latest, tenant } = data;
  const reason = latest?.status === 'VOID' ? (latest.voidReason ?? '') : '';
  const wanted = reason.startsWith(CHANGES) && reason.slice(CHANGES.length);
  const onPaper = (
    <Button onClick={() => setDialog('paper')}>We signed on paper</Button>
  );

  let step: { title: string; text: string; actions?: ReactNode };
  if (latest?.awaiting === 'LANDLORD' && lease.staffId === me) {
    step = {
      title: 'Your turn to sign',
      text: `${first} has signed. The lease starts once you sign too.`,
      actions: (
        <Button variant="contained" onClick={() => setDialog('sign')}>
          Sign the agreement
        </Button>
      ),
    };
  } else if (latest?.awaiting === 'LANDLORD') {
    step = {
      title: 'Waiting for the landlord to sign',
      text: `${first} has signed. Only the person who prepared this lease can sign for the landlord.`,
    };
  } else if (latest?.awaiting === 'TENANT') {
    step = {
      title: `Waiting for ${first} to sign`,
      text: `We emailed ${first} a link. You sign after them. If you change the lease now, you need to send it again.`,
      actions: (
        <>
          <Button variant="outlined" onClick={() => setDialog('send')}>
            Send it again
          </Button>
          {onPaper}
        </>
      ),
    };
  } else if (tenant.hasAccount) {
    step = {
      title: 'Check it, then send it to sign',
      text: `Read what you agreed below. When it is right, send it to ${first} to sign on their phone.`,
      actions: (
        <>
          <Button variant="contained" onClick={() => setDialog('send')}>
            {`Send to ${first}`}
          </Button>
          {onPaper}
        </>
      ),
    };
  } else {
    step = {
      title: 'Get it signed',
      text: tenant.email
        ? `${first} can sign on their phone after opening their account. Or print the agreement below and sign it on paper.`
        : 'Print the agreement below and sign it on paper together.',
      actions: (
        <Button variant="contained" onClick={() => setDialog('paper')}>
          We signed on paper
        </Button>
      ),
    };
  }

  return (
    <>
      {wanted && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          <strong>{first} asked for changes:</strong> {wanted}
        </Alert>
      )}
      {!tenant.hasAccount && tenant.email && (
        <InviteNotice kind="tenant" person={tenant} />
      )}
      <NextStep {...step} />

      {dialog === 'send' && (
        <ActionDialog
          title={`Send the lease to ${first}?`}
          confirmLabel="Send it"
          onClose={close}
          onConfirm={async () => {
            const result = await coreService.post<object>(
              `/leases/${lease.id}/agreement/send`,
            );
            if (result.error) throw new Error(result.error);
            await refresh();
            toast.success(`Sent to ${first}.`);
          }}
        >
          <Typography>
            {`We will email ${first} a link to read and sign it. You sign after them.`}
          </Typography>
        </ActionDialog>
      )}
      {dialog === 'paper' && (
        <PaperDialog leaseId={lease.id} onDone={refresh} onClose={close} />
      )}
      {dialog === 'sign' && latest && (
        <SignAgreement
          leaseId={lease.id}
          signer={latest.terms.landlord}
          onSigned={async () => {
            await refresh();
            toast.success('Signed by both. The lease has started.');
          }}
          onClose={close}
        />
      )}
    </>
  );
}

const MAX_MB = 10;

function PaperDialog({
  leaseId,
  onDone,
  onClose,
}: {
  leaseId: string;
  onDone: () => Promise<unknown>;
  onClose: () => void;
}) {
  const [file, setFile] = useState<File>();
  const input = useRef<HTMLInputElement>(null);
  // If starting the lease fails after the upload, a second try skips it
  const uploaded = useRef<File>(undefined);

  const upload = async (scan: File) => {
    const form = new FormData();
    form.set('kind', 'SIGNED_AGREEMENT');
    form.set('file', scan);
    const result = await coreService.post<object>(
      `/leases/${leaseId}/documents`,
      form,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120_000,
      },
    );
    if (result.error) throw new Error(result.error);
    uploaded.current = scan;
  };

  return (
    <ActionDialog
      title="Signed on paper"
      confirmLabel="Start the lease"
      onClose={onClose}
      onConfirm={async () => {
        if (!file) throw new Error('Add a photo or scan of the signed lease.');
        if (file.size > MAX_MB * 1024 * 1024) {
          throw new Error(`The file is too big. Use one under ${MAX_MB} MB.`);
        }
        if (uploaded.current !== file) await upload(file);
        const result = await coreService.post<object>(
          `/leases/${leaseId}/activate`,
        );
        if (result.error) throw new Error(result.error);
        await onDone();
        toast.success('The lease has started.');
      }}
    >
      <Typography>
        Add a photo or scan of the agreement you both signed. We keep it with
        the lease.
      </Typography>
      <div>
        <input
          ref={input}
          type="file"
          hidden
          accept="application/pdf,image/jpeg,image/png"
          onChange={(e) => setFile(e.target.files?.[0])}
        />
        <Button variant="outlined" onClick={() => input.current?.click()}>
          {file ? 'Choose another file' : 'Choose a photo or PDF'}
        </Button>
        {file && (
          <Typography sx={{ mt: 1, overflowWrap: 'anywhere' }}>
            {file.name}
          </Typography>
        )}
      </div>
    </ActionDialog>
  );
}
