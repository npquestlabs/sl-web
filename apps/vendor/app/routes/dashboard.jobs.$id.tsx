import { Alert, Paper, Typography } from '@mui/material';
import { Entity } from '@repo/ui/components/entity';
import { PageHeader } from '@repo/ui/components/page-header';
import { Phone } from '@repo/ui/components/phone';
import { RepairPhotos } from '@repo/ui/components/repair-photos';
import { Facts, Section } from '@repo/ui/components/section';
import { StatusChip } from '@repo/ui/components/status-chip';
import {
  formatDate,
  formatDateTime,
  formatMoney,
  fullName,
  shorten,
} from '@repo/utils/format';
import { JobActions } from '~/components/job-actions';
import type { Job } from '~/components/jobs-list';

export default function JobPage() {
  return (
    <Entity<Job>
      path="/maintenance/assigned"
      missing="This job is not yours now"
    >
      {(job) => <JobView key={job.id} job={job} />}
    </Entity>
  );
}

function JobView({ job }: { job: Job }) {
  const done = job.status === 'COMPLETED';
  const cancelled = job.status === 'CANCELED';
  const open = !done && !cancelled;
  return (
    <>
      <PageHeader
        title={shorten(job.description, 60)}
        description={<StatusChip kind="job" status={job.status ?? 'PENDING'} />}
        back={
          open
            ? { to: '/dashboard', label: 'Jobs' }
            : { to: '/dashboard/finished', label: 'Finished jobs' }
        }
      />
      {done && (
        <Alert severity="success" sx={{ mb: 4 }}>
          {`Finished on ${formatDate(job.completedAt)}.`}
        </Alert>
      )}
      {cancelled && (
        <Alert severity="info" sx={{ mb: 4 }}>
          The landlord cancelled this job. You don&apos;t need to do it.
        </Alert>
      )}
      {open && <JobActions job={job} />}

      <Section title="The problem">
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography
            sx={{ mb: 2, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}
          >
            {job.description}
          </Typography>
          <RepairPhotos
            requestId={job.id}
            photos={job.photos}
            canChange={!cancelled}
          />
        </Paper>
      </Section>

      <Section title="Where and who to call">
        <Facts
          items={[
            {
              label: 'Where',
              value: [
                `${job.unit.label}, ${job.complex.name}`,
                [job.complex.address, job.complex.cityName]
                  .filter(Boolean)
                  .join(', '),
              ].join('\n'),
            },
            ...job.contacts.map((c) => ({
              label: 'Landlord',
              value: (
                <>
                  {fullName(c)}
                  <br />
                  {c.phone ? <Phone number={c.phone} /> : 'No phone number'}
                </>
              ),
            })),
          ]}
        />
      </Section>

      {(job.scheduledFor || job.cost || job.vendorResponse) && (
        <Section title={done ? 'What you did' : 'What you said'}>
          <Facts
            items={[
              ...(job.scheduledFor
                ? [
                    {
                      label: done ? 'Planned visit' : 'Visit',
                      value: formatDateTime(job.scheduledFor),
                    },
                  ]
                : []),
              ...(job.cost
                ? [
                    {
                      label: 'Price',
                      value: formatMoney(job.cost, job.costCurrency),
                    },
                  ]
                : []),
              ...(job.vendorResponse
                ? [{ label: 'The work', value: job.vendorResponse }]
                : []),
            ]}
          />
        </Section>
      )}
    </>
  );
}
