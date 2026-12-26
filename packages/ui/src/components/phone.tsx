import { Link as MuiLink } from '@mui/material';

/** A phone number to tap and call, with room for a thumb */
export const Phone = ({ number }: { number: string | null }) =>
  number && (
    <MuiLink
      href={`tel:${number.replace(/\s/g, '')}`}
      sx={{ display: 'inline-block', py: 1 }}
    >
      {number}
    </MuiLink>
  );
