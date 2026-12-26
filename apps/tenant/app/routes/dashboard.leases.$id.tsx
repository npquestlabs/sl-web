import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useParams } from 'react-router';
import { toast } from 'sonner';
import { coreService } from '@repo/api/coreService';
import type { Agreement, Schema } from '@repo/api/types';
import { ActionDialog } from '@repo/ui/components/action-dialog';
import { DownloadButton } from '@repo/ui/components/download-button';
import { AgreementDownload, LeaseTerms } from '@repo/ui/components/lease-terms';
import { PageHeader } from '@repo/ui/components/page-header';
import { Section } from '@repo/ui/components/section';
import { SignAgreement } from '@repo/ui/components/sign-agreement';
import { EmptyState, ErrorState } from '@repo/ui/components/states';
import { formatDate, fullName } from '@repo/utils/format';
import { LandlordContact } from '~/components/landlord-contact';
import { useMyLeases } from '~/components/my-leases';
import { PaymentsList } from '~/components/payments-list';
import { RentCard } from '~/components/rent-card';

/** Read the lease, then sign it or ask for changes */
export default function LeasePage() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [dialog, setDialog] = useState<'sign' | 'changes'>();
  const { data, error, refetch } = useQuery({
    queryKey: ['leases', 'one', id],
    queryFn: async () => {
      const [lease, agreements] = await Promise.all([
        coreService.get<Schema<'LeaseDetail'>>(`/leases/${id}`),
        coreService.get<Agreement[]>(`/leases/${id}/agreements`),
      ]);
      const problem = lease.error ?? agreements.error;
      if (problem) throw new Error(problem);
      return { lease, latest: agreements[0] };
    },
  });
  // The same lease, with what is owed on it and who to call
  const mine = useMyLeases().data?.find((l) => l.id === id);

  // After asking for changes the lease goes back to the landlord, out of sight
  if (error) {
    return (
      <Paper variant="outlined">
        <ErrorState
          title="This lease is not open to you now"
          message="Your landlord may be changing it. They will send it to you again when it is ready."
          onRetry={() => void refetch()}
        />
      </Paper>
    );
  }
  if (!data) return <Skeleton variant="rounded" height={400} />;

  const { lease, latest } = data;
  const landlord = latest ? fullName(latest.terms.landlord) : 'your landlord';
  const myTurn = latest?.awaiting === 'TENANT';
  const draft = lease.status === 'DRAFT';

  return (
    <>
      <PageHeader
        title="Your lease"
        description={`${lease.unit.label}, ${lease.unit.complex.name}`}
        back={{ to: '/dashboard', label: 'Home' }}
      />
      {myTurn && (
        <Paper
          variant="outlined"
          component="section"
          sx={{
            p: { xs: 2, sm: 3 },
            mb: 4,
            borderColor: 'primary.main',
            borderWidth: 2,
          }}
        >
          <Typography component="h2" variant="h5">
            Read it, then sign
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {`Read everything below. If something is wrong, tell ${landlord} before you sign.`}
          </Typography>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            sx={{ mt: 2 }}
          >
            <Button variant="contained" onClick={() => setDialog('sign')}>
              Sign the agreement
            </Button>
            <Button onClick={() => setDialog('changes')}>
              Ask for changes
            </Button>
          </Stack>
        </Paper>
      )}
      {latest?.awaiting === 'LANDLORD' && (
        <Alert severity="info" sx={{ mb: 4 }}>
          {`You have signed. We are waiting for ${landlord} to sign.`}
        </Alert>
      )}
      {lease.terminatedAt && (
        <Alert severity="info" sx={{ mb: 4 }}>
          {`This lease was ended early on ${formatDate(lease.terminatedAt)}.`}
        </Alert>
      )}
      {mine && !draft && (
        <Section title="Rent">
          <RentCard lease={mine} />
        </Section>
      )}
      {latest?.status === 'SIGNED' && (
        <Alert severity="success" sx={{ mb: 4 }}>
          You and your landlord have both signed.
        </Alert>
      )}

      <Section title={draft ? 'What you agree to' : 'What you agreed'}>
        <LeaseTerms lease={lease} viewer="tenant" />
        <AgreementDownload leaseId={lease.id} />
      </Section>

      {!draft && (
        <Section
          title="Payments"
          action={
            <DownloadButton
              path={`/leases/${lease.id}/rent-card`}
              fileName="rent-card.pdf"
              label="Rent card (PDF)"
            />
          }
        >
          <PaymentsList
            leaseId={lease.id}
            pageSize={5}
            empty={<EmptyState title="No payments yet" />}
          />
        </Section>
      )}
      {mine && (
        <Section title="Your landlord">
          <LandlordContact landlord={mine.landlord} />
        </Section>
      )}

      {dialog === 'sign' && latest && (
        <SignAgreement
          leaseId={lease.id}
          signer={latest.terms.tenant}
          onSigned={async () => {
            await queryClient.invalidateQueries();
            toast.success('You have signed. Your landlord signs next.');
          }}
          onClose={() => setDialog(undefined)}
        />
      )}
      {dialog === 'changes' && (
        <ChangesDialog
          leaseId={lease.id}
          landlord={landlord}
          onClose={() => setDialog(undefined)}
        />
      )}
    </>
  );
}

function ChangesDialog({
  leaseId,
  landlord,
  onClose,
}: {
  leaseId: string;
  landlord: string;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState('');
  return (
    <ActionDialog
      title="Ask for changes"
      confirmLabel="Send"
      onClose={onClose}
      onConfirm={async () => {
        const result = await coreService.post<object>(
          `/leases/${leaseId}/agreement/request-changes`,
          { message },
        );
        if (result.error) throw new Error(result.error);
        toast.success(`Sent to ${landlord}.`);
        await queryClient.invalidateQueries();
      }}
    >
      <TextField
        label="What should change?"
        multiline
        minRows={3}
        required
        autoFocus
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        slotProps={{ htmlInput: { minLength: 3, maxLength: 1000 } }}
      />
    </ActionDialog>
  );
}
