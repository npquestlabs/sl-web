import { Button, Paper } from '@mui/material';
import { Link } from 'react-router';
import { PageHeader } from '@repo/ui/components/page-header';
import { Facts, Section } from '@repo/ui/components/section';
import { StatusChip } from '@repo/ui/components/status-chip';
import { EmptyState } from '@repo/ui/components/states';
import {
  formatDate,
  formatMoney,
  fullName,
  sentenceCase,
} from '@repo/utils/format';
import { RepairsList } from '@repo/ui/components/repairs-list';
import { Entity } from '@repo/ui/components/entity';
import type { DetailedUnit } from '~/types';

export default function UnitPage() {
  return (
    <Entity<DetailedUnit> path="/units" missing="We couldn't open this unit">
      {(unit) => <Unit unit={unit} />}
    </Entity>
  );
}

function Unit({ unit }: { unit: DetailedUnit }) {
  const lease = unit.activeLease;
  return (
    <>
      <PageHeader
        title={unit.label || 'Unit'}
        description={
          <StatusChip kind="lease" status={lease ? 'ACTIVE' : 'VACANT'} />
        }
        back={{
          to: `/dashboard/properties/complexes/${unit.complex.id}`,
          label: unit.complex.name,
        }}
      />
      <Section
        title="Tenant"
        action={
          lease && (
            <Button component={Link} to={`/dashboard/leases/${lease.id}`}>
              See the lease
            </Button>
          )
        }
      >
        {lease ? (
          <Facts
            items={[
              { label: 'Name', value: fullName(lease.tenant) },
              { label: 'Phone', value: lease.tenant.phone },
              { label: 'Email', value: lease.tenant.email },
              { label: 'Moved in', value: formatDate(lease.startedAt) },
              { label: 'Lease ends', value: formatDate(lease.endsAt) },
            ]}
          />
        ) : (
          <Paper variant="outlined">
            <EmptyState
              title="Nobody is renting this unit"
              action={
                <Button
                  component={Link}
                  to={`/dashboard/leases/create?unit=${unit.id}`}
                  variant="contained"
                >
                  Prepare a lease
                </Button>
              }
            >
              Choose a tenant and agree the rent and dates.
            </EmptyState>
          </Paper>
        )}
      </Section>
      <Section
        title="Details"
        action={
          <Button
            component={Link}
            to={`/dashboard/properties/units/${unit.id}/edit`}
          >
            Change details
          </Button>
        }
      >
        <Facts
          items={[
            { label: 'Type', value: unit.type && sentenceCase(unit.type) },
            {
              label: 'Rent each month',
              value:
                unit.rentAmount &&
                formatMoney(unit.rentAmount, unit.rentCurrency),
            },
            { label: 'Description', value: unit.description },
          ]}
        />
      </Section>
      <Section
        title="Latest repairs"
        action={
          <Button
            component={Link}
            to={`/dashboard/maintenance/create?unit=${unit.id}`}
          >
            Report a problem
          </Button>
        }
      >
        <RepairsList
          repairs={unit.maintenanceRequests}
          empty={<EmptyState title="No problems reported" />}
        />
      </Section>
    </>
  );
}
