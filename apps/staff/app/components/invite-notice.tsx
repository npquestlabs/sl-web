import { useMutation } from '@tanstack/react-query';
import { Alert, Button, Paper } from '@mui/material';
import { toast } from 'sonner';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { InviteLink } from './invite-link';

const WHY = {
  tenant: {
    path: '/tenants',
    joined: 'They need it to sign and pay on their phone.',
    noEmail: 'You can still sign a lease on paper.',
  },
  vendor: {
    path: '/vendors',
    joined: 'They need it to choose a day and give you a price.',
    noEmail: 'You can still send them repairs, and call them.',
  },
};

/** What they can't do until they join, and help to get them there */
export function InviteNotice({
  kind,
  person,
}: {
  kind: keyof typeof WHY;
  person: Pick<Schema<'TenantViewOutput'>, 'id' | 'firstName' | 'email'>;
}) {
  const why = WHY[kind];
  const invite = useMutation({
    mutationFn: async () => {
      const result = await coreService.post<{ inviteToken?: string }>(
        `${why.path}/${person.id}/invite`,
      );
      if (result.error) throw new Error(result.error);
      return result.inviteToken;
    },
    onSuccess: (token) =>
      toast.success(`We sent an invitation to ${person.email}.`, {
        description: <InviteLink token={token} app={kind} />,
      }),
    onError: (e) => toast.error(e.message),
  });

  return (
    <Paper sx={{ mb: 4 }} elevation={0}>
      <Alert
        severity="info"
        action={
          person.email && (
            <Button
              color="inherit"
              loading={invite.isPending}
              onClick={() => invite.mutate()}
            >
              Send invitation again
            </Button>
          )
        }
      >
        {person.email
          ? `${person.firstName} has not opened their account yet. ${why.joined}`
          : `${person.firstName} has no email, so they can't have an account. ${why.noEmail}`}
      </Alert>
    </Paper>
  );
}
