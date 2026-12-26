import { Alert, Link as MuiLink, Paper, Typography } from '@mui/material';
import { Link } from 'react-router';
import type { Schema } from '@repo/api/types';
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
import { RepairActions } from '~/components/repair-actions';
import { Entity } from '@repo/ui/components/entity';

type Repair = Schema<'MaintenanceDetail'>;

export default function RepairPage() {
  return (
    <Entity<Repair> path="/maintenance" missing="We couldn't open this repair">
      {(repair) => <RepairView key={repair.id} repair={repair} />}
    </Entity>
  );
}

function RepairView({ repair }: { repair: Repair }) {
  const { vendor, reporter } = repair;
  const done = repair.status === 'COMPLETED';
  const cancelled = repair.status === 'CANCELED';
  return (
    <>
      <PageHeader
        title={shorten(repair.description, 60)}
        description={
          <StatusChip kind="maintenance" status={repair.status ?? 'PENDING'} />
        }
        back={{ to: '/dashboard/maintenance', label: 'Repairs' }}
      />

      {done && (
        <Alert severity="success" sx={{ mb: 4 }}>
          {`Fixed on ${formatDate(repair.completedAt ?? repair.updatedAt)}.`}
        </Alert>
      )}
      {cancelled && (
        <Alert severity="info" sx={{ mb: 4 }}>
          This repair was cancelled.
        </Alert>
      )}

      <Section title="The problem">
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography
            sx={{ mb: 2, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}
          >
            {repair.description}
          </Typography>
          <RepairPhotos
            requestId={repair.id}
            photos={repair.photos}
            canChange={!cancelled}
          />
        </Paper>
      </Section>

      {!done && !cancelled && <RepairActions repair={repair} />}

      <Section title="Details">
        <Facts
          items={[
            {
              label: 'Where',
              value: (
                <MuiLink
                  component={Link}
                  to={`/dashboard/properties/units/${repair.unit.id}`}
                >
                  {repair.unit.label}, {repair.unit.complex.name}
                </MuiLink>
              ),
            },
            {
              label: 'Reported by',
              value: reporter && (
                <>
                  {reporter.role === 'Staff'
                    ? `${fullName(reporter)} (landlord)`
                    : fullName(reporter)}
                  {`, ${formatDate(repair.createdAt)}`}
                  <br />
                  <Phone number={reporter.phone} />
                </>
              ),
            },
            {
              label: 'Vendor',
              value: vendor ? (
                <>
                  <MuiLink
                    component={Link}
                    to={`/dashboard/vendors/${vendor.id}`}
                  >
                    {fullName(vendor)}
                  </MuiLink>
                  {vendor.specialty && `, ${vendor.specialty}`}
                  <br />
                  <Phone number={vendor.phone} />
                </>
              ) : (
                'Nobody'
              ),
            },
            ...(repair.vendorResponse
              ? [{ label: 'What they said', value: repair.vendorResponse }]
              : []),
            ...(repair.scheduledFor
              ? [{ label: 'Visit', value: formatDateTime(repair.scheduledFor) }]
              : []),
            ...(repair.cost
              ? [
                  {
                    label: done ? 'Cost' : 'Price they gave',
                    value: formatMoney(repair.cost, repair.costCurrency),
                  },
                ]
              : []),
          ]}
        />
      </Section>
    </>
  );
}
