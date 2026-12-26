import { useSearchParams } from 'react-router';
import { PageHeader } from '@repo/ui/components/page-header';
import { UnitForm } from '~/components/unit-form';

export default function AddUnitPage() {
  const property = useSearchParams()[0].get('property') ?? undefined;
  return (
    <>
      <PageHeader
        title="Add a unit"
        description="One room, flat or house that a tenant rents."
        back={
          property
            ? {
                to: `/dashboard/properties/complexes/${property}`,
                label: 'Back to the property',
              }
            : { to: '/dashboard/properties/units', label: 'All units' }
        }
      />
      <UnitForm complexId={property} />
    </>
  );
}
