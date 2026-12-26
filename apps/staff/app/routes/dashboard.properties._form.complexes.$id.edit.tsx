import { PageHeader } from '@repo/ui/components/page-header';
import { PropertyForm } from '~/components/property-form';
import { Entity } from '@repo/ui/components/entity';
import type { DetailedComplex } from '~/types';

export default function EditPropertyPage() {
  return (
    <Entity<DetailedComplex>
      path="/complexes"
      missing="We couldn't open this property"
    >
      {(property) => (
        <>
          <PageHeader
            title="Change property details"
            back={{
              to: `/dashboard/properties/complexes/${property.id}`,
              label: property.name,
            }}
          />
          <PropertyForm property={property} />
        </>
      )}
    </Entity>
  );
}
