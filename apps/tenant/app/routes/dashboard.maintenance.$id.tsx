import { Alert, Button, Paper, Typography } from '@mui/material';
import { Link } from 'react-router';
import type { Schema } from '@repo/api/types';
import { Entity } from '@repo/ui/components/entity';
import { PageHeader } from '@repo/ui/components/page-header';
import { RepairPhotos } from '@repo/ui/components/repair-photos';
import { Facts, Section } from '@repo/ui/components/section';
import { StatusChip } from '@repo/ui/components/status-chip';
import {
  formatDate,
  formatDateTime,
  fullName,
  shorten,
} from '@repo/utils/format';
import { place } from '~/components/my-leases';

type Report = Schema<'MyReport'>;

export default function RepairPage() {
  return (
    <Entity<Report>
      path="/maintenance/mine"
      missing="We couldn't open this repair"
    >
      {(report) => <ReportView key={report.id} report={report} />}
    </Entity>
  );
}

/** What is happening with it, in a sentence or two */
function news({ status, vendor, scheduledFor }: Report) {
  const who = vendor && fullName(vendor);
  if (status === 'IN_PROGRESS') return 'It is being fixed now.';
  if (scheduledFor) {
    const when = formatDateTime(scheduledFor);
    return new Date(scheduledFor) > new Date()
      ? `${who ?? 'Somebody'} will come on ${when}. Make sure somebody is home to open the door.`
      : `A visit was planned for ${when}. If nobody came, call your landlord.`;
  }
  if (who) {
    return `${who} was asked to fix it. We will tell you when a visit is planned.`;
  }
  return 'Your landlord knows about it. We will tell you when somebody is coming.';
}

function ReportView({ report }: { report: Report }) {
  const { vendor, status } = report;
  const done = status === 'COMPLETED';
  const cancelled = status === 'CANCELED';
  return (
    <>
      <PageHeader
        title={shorten(report.description, 60)}
        description={
          <StatusChip kind="maintenance" status={status ?? 'PENDING'} />
        }
        back={{ to: '/dashboard/maintenance', label: 'Repairs' }}
      />
      {done && (
        <Alert
          severity="success"
          sx={{ mb: 4 }}
          action={
            <Button
              component={Link}
              to={`/dashboard/maintenance/create?unit=${report.unit.id}`}
              color="inherit"
              sx={{ whiteSpace: 'nowrap' }}
            >
              Report again
            </Button>
          }
        >
          {`Fixed on ${formatDate(report.completedAt ?? report.updatedAt)}. If it is still broken, report it again.`}
        </Alert>
      )}
      {cancelled && (
        <Alert severity="info" sx={{ mb: 4 }}>
          Your landlord cancelled this repair. If the problem is still there,
          speak to them.
        </Alert>
      )}
      {!done && !cancelled && (
        <Alert severity="info" sx={{ mb: 4 }}>
          {news(report)}
        </Alert>
      )}

      <Section title="The problem">
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography
            sx={{ mb: 2, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}
          >
            {report.description}
          </Typography>
          <RepairPhotos
            requestId={report.id}
            photos={report.photos}
            canChange={!cancelled && !done}
          />
        </Paper>
      </Section>

      <Section title="Details">
        <Facts
          items={[
            { label: 'Where', value: place(report) },
            { label: 'Reported', value: formatDate(report.createdAt) },
            ...(vendor
              ? [
                  {
                    label: 'Who fixes it',
                    value:
                      fullName(vendor) +
                      (vendor.specialty ? `, ${vendor.specialty}` : ''),
                  },
                ]
              : []),
          ]}
        />
      </Section>
    </>
  );
}
