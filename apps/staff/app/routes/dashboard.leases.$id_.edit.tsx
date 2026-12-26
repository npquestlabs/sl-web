import { Alert } from '@mui/material';
import type { Schema } from '@repo/api/types';
import { PageHeader } from '@repo/ui/components/page-header';
import { fullName } from '@repo/utils/format';
import { LeaseForm } from '~/components/lease-form';
import { Entity } from '@repo/ui/components/entity';

export default function EditLeasePage() {
  return (
    <Entity<Schema<'LeaseDetail'>>
      path="/leases"
      missing="We couldn't open this lease"
    >
      {(lease) => (
        <>
          <PageHeader
            title="Change the lease"
            description={`${fullName(lease.tenant)}, ${lease.unit.label}, ${lease.unit.complex.name}`}
            back={{
              to: `/dashboard/leases/${lease.id}`,
              label: 'Back to the lease',
            }}
          />
          {lease.status === 'DRAFT' ? (
            <LeaseForm lease={lease} />
          ) : (
            <Alert severity="info">
              This lease is already signed, so it can&apos;t be changed. You can
              renew it or end it instead.
            </Alert>
          )}
        </>
      )}
    </Entity>
  );
}
