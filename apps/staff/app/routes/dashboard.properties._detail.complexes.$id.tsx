import { useState } from 'react';
import { Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Link } from 'react-router';
import { PageHeader } from '@repo/ui/components/page-header';
import { Facts, Section } from '@repo/ui/components/section';
import { EmptyState } from '@repo/ui/components/states';
import { fullName } from '@repo/utils/format';
import { UnitsList } from '~/components/units-list';
import { Entity } from '@repo/ui/components/entity';
import type { DetailedComplex } from '~/types';

export default function PropertyPage() {
  return (
    <Entity<DetailedComplex>
      path="/complexes"
      missing="We couldn't open this property"
    >
      {(property) => <Property key={property.id} property={property} />}
    </Entity>
  );
}

function Property({ property }: { property: DetailedComplex }) {
  const [page, setPage] = useState(1);
  const addUnit = (
    <Button
      component={Link}
      to={`/dashboard/properties/units/create?property=${property.id}`}
      variant="contained"
      startIcon={<AddIcon />}
    >
      Add unit
    </Button>
  );
  return (
    <>
      <PageHeader
        title={property.name}
        description={[property.address, property.cityName]
          .filter(Boolean)
          .join(', ')}
        back={{ to: '/dashboard/properties/complexes', label: 'Properties' }}
        action={addUnit}
      />
      <Section title="Units">
        <UnitsList
          complexId={property.id}
          page={page}
          onPage={setPage}
          empty={
            <EmptyState title="No units here yet" action={addUnit}>
              A unit is one room, flat or house that a tenant rents.
            </EmptyState>
          }
        />
      </Section>
      <Section
        title="Details"
        action={
          <Button
            component={Link}
            to={`/dashboard/properties/complexes/${property.id}/edit`}
          >
            Change details
          </Button>
        }
      >
        <Facts
          items={[
            { label: 'Address', value: property.address },
            { label: 'Town or city', value: property.cityName },
            { label: 'Notes', value: property.notes },
            {
              label: 'Looked after by',
              value: property.assignments
                .map((a) => fullName(a.staff))
                .join(', '),
            },
          ]}
        />
      </Section>
    </>
  );
}
