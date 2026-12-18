import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button, InputAdornment, TextField, Typography } from '@mui/material';
import { toast } from 'sonner';
import { coreService } from '@repo/api/coreService';
import { ActionDialog } from '@repo/ui/components/action-dialog';
import { NextStep } from '@repo/ui/components/next-step';
import { formatDateTime } from '@repo/utils/format';
import { parseAmount } from '@repo/utils/rent';
import type { Job } from './jobs-list';

/** What the vendor does next: answer, then come, then say it is done */
export function JobActions({ job }: { job: Job }) {
  const [dialog, setDialog] = useState<'answer' | 'done'>();
  const queryClient = useQueryClient();
  const planned = job.scheduledFor;
  const past = planned && new Date(planned) < new Date();
  const started = job.status === 'IN_PROGRESS';

  const send = async (path: string, body: object, message: string) => {
    const result = await coreService.post<object>(
      `/maintenance/${job.id}/${path}`,
      body,
    );
    if (result.error) throw new Error(result.error);
    await queryClient.invalidateQueries({ queryKey: ['maintenance'] });
    toast.success(message);
  };

  return (
    <>
      {job.status === 'PENDING' ? (
        <NextStep
          title="Can you do this job?"
          text="Choose a day and give your price. If you can't do it, call the landlord below so they can ask somebody else."
          actions={
            <Button variant="contained" onClick={() => setDialog('answer')}>
              Choose a day and price
            </Button>
          }
        />
      ) : (
        <NextStep
          title={
            past || started || !planned
              ? 'Is the work done?'
              : `Your visit is on ${formatDateTime(planned)}`
          }
          text={
            past && !started
              ? `You planned to come on ${formatDateTime(planned)}. When the work is done, say so here.`
              : 'When the work is done, say so here. The landlord will be told.'
          }
          actions={
            <>
              <Button variant="contained" onClick={() => setDialog('done')}>
                The work is done
              </Button>
              {!started && (
                <Button variant="outlined" onClick={() => setDialog('answer')}>
                  Change the day or price
                </Button>
              )}
            </>
          }
        />
      )}
      {dialog === 'answer' && (
        <AnswerDialog
          job={job}
          onClose={() => setDialog(undefined)}
          onSend={(body) =>
            send('vendor-response', body, 'Sent. The landlord has been told.')
          }
        />
      )}
      {dialog === 'done' && (
        <DoneDialog
          job={job}
          onClose={() => setDialog(undefined)}
          onSend={(body) => send('complete', body, 'Well done. Job finished.')}
        />
      )}
    </>
  );
}

/** "2027-01-05T14:00", as the date box wants it, in the person's own time */
function forInput(date: string) {
  const d = new Date(date);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

const plain = (cost: string | null) => (cost ? String(Number(cost)) : '');

function readPrice(typed: string) {
  const amount = parseAmount(typed);
  if (amount === null) throw new Error('Type the price as a number, like 350.');
  return amount;
}

function PriceField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <TextField
      label={label}
      required
      value={value}
      onChange={(e) => onChange(e.target.value)}
      helperText={hint}
      slotProps={{
        htmlInput: { inputMode: 'decimal' },
        inputLabel: { shrink: true },
        input: {
          startAdornment: <InputAdornment position="start">GH₵</InputAdornment>,
        },
      }}
    />
  );
}

function AnswerDialog({
  job,
  onSend,
  onClose,
}: {
  job: Job;
  onSend: (body: object) => Promise<void>;
  onClose: () => void;
}) {
  const [when, setWhen] = useState(
    job.scheduledFor ? forInput(job.scheduledFor) : '',
  );
  const [cost, setCost] = useState(plain(job.cost));
  const [plan, setPlan] = useState(job.vendorResponse ?? '');
  return (
    <ActionDialog
      title="Your day and price"
      confirmLabel="Send"
      onClose={onClose}
      onConfirm={async () => {
        const date = new Date(when);
        if (date <= new Date()) {
          throw new Error('Choose a time that has not passed yet.');
        }
        const amount = readPrice(cost);
        if (plan.trim().length < 10) {
          throw new Error('Say a little more about what you will do.');
        }
        await onSend({
          scheduledFor: date.toISOString(),
          cost: amount,
          vendorResponse: plan.trim(),
        });
      }}
    >
      <TextField
        label="When will you come?"
        type="datetime-local"
        required
        value={when}
        onChange={(e) => setWhen(e.target.value)}
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <PriceField
        label="Your price"
        hint="For everything: work and parts"
        value={cost}
        onChange={setCost}
      />
      <TextField
        label="What will you do?"
        required
        multiline
        minRows={2}
        value={plan}
        onChange={(e) => setPlan(e.target.value)}
        helperText='Like "Change the tap and test it"'
      />
    </ActionDialog>
  );
}

function DoneDialog({
  job,
  onSend,
  onClose,
}: {
  job: Job;
  onSend: (body: object) => Promise<void>;
  onClose: () => void;
}) {
  const [cost, setCost] = useState(plain(job.cost));
  return (
    <ActionDialog
      title="Is the work done?"
      confirmLabel="Yes, it is done"
      dismissLabel="Not yet"
      onClose={onClose}
      onConfirm={() => onSend({ cost: readPrice(cost) })}
    >
      <PriceField
        label="What did it cost?"
        hint="Change it if the final price is different"
        value={cost}
        onChange={setCost}
      />
      <Typography>
        You can&apos;t change this after. You can still add photos of the
        finished work.
      </Typography>
    </ActionDialog>
  );
}
