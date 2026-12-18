import { Link as MuiLink } from '@mui/material';
import { Phone } from '@repo/ui/components/phone';
import { Facts } from '@repo/ui/components/section';
import { fullName } from '@repo/utils/format';
import type { MyLease } from './my-leases';

export const LandlordContact = ({
  landlord,
}: {
  landlord: MyLease['landlord'];
}) => (
  <Facts
    items={[
      { label: 'Name', value: fullName(landlord) },
      { label: 'Phone', value: <Phone number={landlord.phone} /> },
      {
        label: 'Email',
        value: (
          <MuiLink href={`mailto:${landlord.email}`}>{landlord.email}</MuiLink>
        ),
      },
    ].filter((i) => i.label !== 'Phone' || landlord.phone)}
  />
);
