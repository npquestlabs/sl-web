import { Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Link } from 'react-router';
import type { Schema } from '@repo/api/types';
import { PageHeader } from '@repo/ui/components/page-header';
import { Facts, Section } from '@repo/ui/components/section';
import { EmptyState } from '@repo/ui/components/states';
import { fullName, ID_TYPES } from '@repo/utils/format';
import { InviteNotice } from '~/components/invite-notice';
import { LeasesList } from '~/components/leases-list';
import { Entity } from '@repo/ui/components/entity';

type Tenant = Omit<Schema<'TenantDetail'>, 'leases'> & {
  leases: (Schema<'LeaseOutput'> & { unit: { label: string } })[];
};

export default function TenantPage() {
  return (
    <Entity<Tenant> path="/tenants" missing="We couldn't open this tenant">
      {(tenant) => <TenantView key={tenant.id} tenant={tenant} />}
    </Entity>
  );
}

function TenantView({ tenant }: { tenant: Tenant }) {
  const newLease = (
    <Button
      component={Link}
      to={`/dashboard/leases/create?tenant=${tenant.id}`}
      variant="contained"
      startIcon={<AddIcon />}
    >
      New lease
    </Button>
  );
  return (
    <>
      <PageHeader
        title={fullName(tenant)}
        back={{ to: '/dashboard/tenants', label: 'Tenants' }}
        action={newLease}
      />
      {!tenant.hasAccount && <InviteNotice kind="tenant" person={tenant} />}
      <Section title="Leases">
        <LeasesList
          named="unit"
          leases={tenant.leases}
          empty={
            <EmptyState title="No lease yet">
              {`Prepare a lease to say which unit ${tenant.firstName} rents, for how long and for how much.`}
            </EmptyState>
          }
        />
      </Section>
      <Section title="Details">
        <Facts
          items={[
            { label: 'Phone', value: tenant.phone },
            { label: 'Email', value: tenant.email },
            { label: 'Address', value: tenant.address },
            {
              label: 'ID card',
              value:
                tenant.idType &&
                `${ID_TYPES[tenant.idType]} ${tenant.idNumber ?? ''}`,
            },
          ]}
        />
      </Section>
    </>
  );
}
