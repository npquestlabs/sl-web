import { TextField } from '@mui/material';

/** One box for a 6-digit code: easy to paste into, and phones can fill it in */
export function CodeField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <TextField
      label="6-digit code"
      required
      autoFocus
      autoComplete="one-time-code"
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
      slotProps={{
        htmlInput: {
          inputMode: 'numeric',
          pattern: '[0-9]{6}',
          title: 'The code is 6 numbers',
          style: { fontSize: '1.5rem', letterSpacing: '0.3em' },
        },
      }}
    />
  );
}
