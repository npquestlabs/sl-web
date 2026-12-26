import { PageHeader } from '@repo/ui/components/page-header';
import { UnitForm } from '~/components/unit-form';
import { Entity } from '@repo/ui/components/entity';
import type { DetailedUnit } from '~/types';

export default function EditUnitPage() {
  return (
    <Entity<DetailedUnit> path="/units" missing="We couldn't open this unit">
      {(unit) => (
        <>
          <PageHeader
            title="Change unit details"
            back={{
              to: `/dashboard/properties/units/${unit.id}`,
              label: unit.label || 'Unit',
            }}
          />
          <UnitForm unit={unit} />
        </>
      )}
    </Entity>
  );
}
