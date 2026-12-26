import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button, Link as MuiLink, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { ActionDialog } from '@repo/ui/components/action-dialog';
import { PageHeader } from '@repo/ui/components/page-header';
import { Facts, Section } from '@repo/ui/components/section';
import { EmptyState } from '@repo/ui/components/states';
import { fullName } from '@repo/utils/format';
import { InviteNotice } from '~/components/invite-notice';
import { RepairsList } from '@repo/ui/components/repairs-list';
import { Entity } from '@repo/ui/components/entity';

type Vendor = Schema<'VendorDetail'>;

export default function VendorPage() {
  return (
    <Entity<Vendor> path="/vendors" missing="We couldn't open this vendor">
      {(vendor) => <VendorView key={vendor.id} vendor={vendor} />}
    </Entity>
  );
}

function VendorView({ vendor }: { vendor: Vendor }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [removing, setRemoving] = useState(false);
  return (
    <>
      <PageHeader
        title={fullName(vendor)}
        description={vendor.specialty}
        back={{ to: '/dashboard/vendors', label: 'Vendors' }}
      />
      {!vendor.hasAccount && <InviteNotice kind="vendor" person={vendor} />}
      <Section title="Details">
        <Facts
          items={[
            {
              label: 'Phone',
              value: vendor.phone && (
                <MuiLink href={`tel:${vendor.phone.replace(/\s/g, '')}`}>
                  {vendor.phone}
                </MuiLink>
              ),
            },
            { label: 'Email', value: vendor.email },
            { label: 'Work', value: vendor.specialty },
          ]}
        />
      </Section>
      <Section title="Repairs for you">
        <RepairsList
          show={['unit']}
          repairs={vendor.jobs}
          empty={
            <EmptyState title="Nothing yet">
              {`Open a repair to send ${vendor.firstName} to fix it.`}
            </EmptyState>
          }
        />
      </Section>
      <Button
        color="error"
        variant="outlined"
        onClick={() => setRemoving(true)}
      >
        Remove from my vendors
      </Button>
      {removing && (
        <ActionDialog
          title={`Remove ${vendor.firstName}?`}
          confirmLabel="Remove"
          danger
          onClose={() => setRemoving(false)}
          onConfirm={async () => {
            const result = await coreService.delete<
              object & { error?: string }
            >(`/vendors/${vendor.id}`);
            if (result.error) throw new Error(result.error);
            // Not this vendor's own page: it is gone for us now
            await queryClient.invalidateQueries({
              queryKey: ['vendors', 'list'],
            });
            await queryClient.invalidateQueries({
              queryKey: ['vendors', 'choices'],
            });
            toast.success(`${vendor.firstName} was removed from your vendors.`);
            navigate('/dashboard/vendors', { replace: true });
          }}
        >
          <Typography>
            The repairs they did stay on record. You can add them again later.
          </Typography>
        </ActionDialog>
      )}
    </>
  );
}
