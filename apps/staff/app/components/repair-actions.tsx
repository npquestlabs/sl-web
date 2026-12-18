import { useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Button,
  InputAdornment,
  Link as MuiLink,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { ActionDialog } from '@repo/ui/components/action-dialog';
import { NextStep } from '@repo/ui/components/next-step';
import { Section } from '@repo/ui/components/section';
import { formatDateTime, fullName } from '@repo/utils/format';
import { parseAmount } from '@repo/utils/rent';
import { Picker } from './picker';

type Repair = Schema<'MaintenanceDetail'>;
export type Vendor = Schema<'VendorView'>;
type Kind = 'send' | 'plan' | 'fixed' | 'takeBack' | 'cancel';

/** What to do next about an open repair, and everything else that can be done */
export function RepairActions({ repair }: { repair: Repair }) {
  const navigate = useNavigate();
  // Back from adding a new vendor for this repair: ready to send them
  const added = (useLocation().state as { vendor?: Vendor } | null)?.vendor;
  const [dialog, setDialog] = useState<Kind | undefined>(
    added && added.id !== repair.vendor?.id ? 'send' : undefined,
  );
  const queryClient = useQueryClient();
  const { vendor } = repair;
  const first = vendor?.firstName;
  const planned = repair.scheduledFor;

  const close = () => {
    setDialog(undefined);
    if (added) navigate('.', { replace: true, state: null });
  };
  const button = (
    kind: Kind,
    label: string,
    props: { variant?: 'contained'; color?: 'error' } = {},
  ) => (
    <Button
      key={kind}
      variant="outlined"
      {...props}
      onClick={() => setDialog(kind)}
    >
      {label}
    </Button>
  );
  const main = { variant: 'contained' } as const;

  let step: { title: string; text: string; actions: ReactNode };
  const others: ReactNode[] = [];
  if (planned) {
    const past = new Date(planned) < new Date();
    step = {
      title: past
        ? 'Is it fixed?'
        : `Visit planned for ${formatDateTime(planned)}`,
      text: past
        ? `The visit was planned for ${formatDateTime(planned)}.`
        : `${first ?? 'Somebody you arranged'} will come. When the work is done, mark it as fixed.`,
      actions: (
        <>
          {button('fixed', 'Mark as fixed', past ? main : {})}
          {button('plan', 'Change the day')}
        </>
      ),
    };
  } else if (vendor) {
    let text = `We told ${first}. They will choose a day and give you a price.`;
    if (!vendor.email) {
      text = `${first} has no email, so we could not tell them. Call them, then put the day here.`;
    } else if (!vendor.hasAccount) {
      text = `We emailed ${first}, but they have not opened their account yet. You can call them and put the day here yourself.`;
    }
    step = {
      title: `Waiting for ${first} to choose a day`,
      text,
      actions: (
        <>
          {vendor.phone && (
            <Button
              variant="contained"
              href={`tel:${vendor.phone.replace(/\s/g, '')}`}
            >
              {`Call ${vendor.phone}`}
            </Button>
          )}
          {button('plan', 'Set the day')}
        </>
      ),
    };
    others.push(button('fixed', 'Mark as fixed'));
  } else {
    step = {
      title: 'Choose who will fix it',
      text: 'Send a vendor from your list, or arrange it yourself and set the day.',
      actions: (
        <>
          {button('send', 'Send a vendor', main)}
          {button('plan', 'I will arrange it')}
        </>
      ),
    };
    others.push(button('fixed', 'Mark as fixed'));
  }
  if (vendor) {
    others.push(button('send', 'Send someone else'));
    others.push(button('takeBack', `Take it back from ${first}`));
  } else if (planned) others.push(button('send', 'Send a vendor'));
  others.push(button('cancel', 'Cancel this repair', { color: 'error' }));

  const act = async (work: () => Promise<{ error?: string }>, done: string) => {
    const result = await work();
    if (result.error) throw new Error(result.error);
    await queryClient.invalidateQueries();
    toast.success(done);
  };
  const path = `/maintenance/${repair.id}`;
  // Landlords know what they did themselves
  const tell =
    repair.reporter?.role === 'Tenant' ? repair.reporter.firstName : undefined;

  return (
    <>
      <NextStep {...step} />
      <Section title="Other things you can do">
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          sx={{ gap: 1.5, flexWrap: 'wrap' }}
        >
          {others}
        </Stack>
      </Section>

      {dialog === 'send' && (
        <SendDialog
          repair={repair}
          start={added}
          onClose={close}
          onSend={(v) =>
            act(
              () =>
                coreService.post<object>(`${path}/assign`, { vendorId: v.id }),
              v.email
                ? `We told ${v.firstName} about it.`
                : `Saved. ${v.firstName} has no email, so please call them.`,
            )
          }
        />
      )}
      {dialog === 'plan' && (
        <PlanDialog
          tell={tell}
          onClose={close}
          onPlan={(scheduledFor) =>
            act(
              () =>
                coreService.put<object>(path, {
                  status: 'SCHEDULED',
                  scheduledFor,
                }),
              'Day saved.',
            )
          }
        />
      )}
      {dialog === 'fixed' && (
        <FixedDialog
          repair={repair}
          tell={tell}
          onClose={close}
          onFixed={(cost) =>
            act(
              () =>
                coreService.put<object>(path, { status: 'COMPLETED', cost }),
              'Marked as fixed.',
            )
          }
        />
      )}
      {dialog === 'takeBack' && (
        <ActionDialog
          title={`Take it back from ${first}?`}
          confirmLabel="Take it back"
          onClose={close}
          onConfirm={() =>
            act(
              () => coreService.delete<object>(`${path}/assign`),
              'It is yours again.',
            )
          }
        >
          <Typography>
            {`${first} will no longer see this repair, and their day and price are removed. We don't tell them, so let them know.`}
          </Typography>
        </ActionDialog>
      )}
      {dialog === 'cancel' && (
        <ActionDialog
          title="Cancel this repair?"
          confirmLabel="Cancel the repair"
          dismissLabel="Keep it"
          danger
          onClose={close}
          onConfirm={() =>
            act(
              () => coreService.put<object>(path, { status: 'CANCELED' }),
              'Repair cancelled.',
            )
          }
        >
          <Typography>
            {[tell, first].filter(Boolean).length
              ? `We will tell ${[tell, first].filter(Boolean).join(' and ')}. You can't undo this.`
              : "You can't undo this."}
          </Typography>
        </ActionDialog>
      )}
    </>
  );
}

function SendDialog({
  repair,
  start,
  onSend,
  onClose,
}: {
  repair: Repair;
  start?: Vendor;
  onSend: (vendor: Vendor) => Promise<void>;
  onClose: () => void;
}) {
  const [vendor, setVendor] = useState<Vendor | null>(start ?? null);
  const startsOver = repair.vendor && repair.scheduledFor;
  return (
    <ActionDialog
      title="Who should fix it?"
      confirmLabel={vendor ? `Send ${vendor.firstName}` : 'Send'}
      onClose={onClose}
      onConfirm={async () => {
        if (!vendor) throw new Error('Choose a vendor first.');
        if (vendor.id === repair.vendor?.id) {
          throw new Error(`${vendor.firstName} already has this repair.`);
        }
        await onSend(vendor);
      }}
    >
      <Picker<Vendor>
        path="/vendors"
        label="Vendor"
        value={vendor}
        onChange={setVendor}
        name={fullName}
        hint={(v) => [v.specialty, v.phone].filter(Boolean).join(', ')}
        helperText="Type a name or the kind of work, like plumbing"
      />
      <MuiLink
        component={Link}
        to={`/dashboard/vendors/create?repair=${repair.id}`}
        sx={{ alignSelf: 'flex-start', py: 1 }}
      >
        Add somebody new
      </MuiLink>
      {startsOver && (
        <Typography>
          {`${repair.vendor!.firstName}'s day and price will be removed.`}
        </Typography>
      )}
    </ActionDialog>
  );
}

function PlanDialog({
  tell,
  onPlan,
  onClose,
}: {
  tell?: string;
  onPlan: (when: string) => Promise<void>;
  onClose: () => void;
}) {
  const [when, setWhen] = useState('');
  return (
    <ActionDialog
      title="When will they come?"
      confirmLabel="Save the day"
      onClose={onClose}
      onConfirm={async () => {
        const date = new Date(when);
        if (date <= new Date()) {
          throw new Error('Choose a time that has not passed yet.');
        }
        await onPlan(date.toISOString());
      }}
    >
      <TextField
        label="Day and time"
        type="datetime-local"
        required
        value={when}
        onChange={(e) => setWhen(e.target.value)}
        slotProps={{ inputLabel: { shrink: true } }}
      />
      {tell && <Typography>{`We will tell ${tell} the day.`}</Typography>}
    </ActionDialog>
  );
}

function FixedDialog({
  repair,
  tell,
  onFixed,
  onClose,
}: {
  repair: Repair;
  tell?: string;
  onFixed: (cost?: number) => Promise<void>;
  onClose: () => void;
}) {
  const [cost, setCost] = useState(
    repair.cost ? String(Number(repair.cost)) : '',
  );
  return (
    <ActionDialog
      title="Is it fixed?"
      confirmLabel="Mark as fixed"
      onClose={onClose}
      onConfirm={async () => {
        const amount = parseAmount(cost);
        if (cost.trim() && amount === null) {
          throw new Error(
            'Type the cost as a number, like 350, or leave it empty.',
          );
        }
        await onFixed(amount ?? undefined);
      }}
    >
      <TextField
        label="What did it cost?"
        value={cost}
        onChange={(e) => setCost(e.target.value)}
        helperText="You can leave this empty"
        slotProps={{
          htmlInput: { inputMode: 'decimal' },
          inputLabel: { shrink: true },
          input: {
            startAdornment: (
              <InputAdornment position="start">GH₵</InputAdornment>
            ),
          },
        }}
      />
      <Typography>
        {`${tell ? `We will tell ${tell} it is fixed. ` : ''}You can't open it again after this.`}
      </Typography>
    </ActionDialog>
  );
}
