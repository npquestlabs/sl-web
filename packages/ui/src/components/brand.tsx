import { Stack, Typography } from '@mui/material';
import AppLogo from './logo';

/** Logo and name, in brand colours for light and dark */
export function Brand({ size = 40 }: { size?: number }) {
  return (
    <Stack
      component="span"
      direction="row"
      sx={{ alignItems: 'center', gap: 1 }}
    >
      <AppLogo
        color1="var(--mui-palette-secondary-main)"
        color2="var(--mui-palette-primary-main)"
        size={size}
      />
      <Typography
        component="span"
        sx={{ fontWeight: 700, fontSize: '1.125rem', color: 'text.primary' }}
      >
        Smart Landlord
      </Typography>
    </Stack>
  );
}
