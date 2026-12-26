import { PageHeader } from '@repo/ui/components/page-header';
import { PropertyForm } from '~/components/property-form';

export default function AddPropertyPage() {
  return (
    <>
      <PageHeader
        title="Add a property"
        description="A building or compound you rent out."
        back={{ to: '/dashboard/properties/complexes', label: 'Properties' }}
      />
      <PropertyForm />
    </>
  );
}
