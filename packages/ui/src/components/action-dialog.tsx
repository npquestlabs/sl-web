import { useState, type FormEvent, type ReactNode } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
} from '@mui/material';

/**
 * A question or a short form before something that matters. Stays open, with
 * the reason, if it didn't work. Mount it when needed: it starts fresh.
 */
export function ActionDialog({
  title,
  confirmLabel,
  dismissLabel = 'Cancel',
  danger,
  onConfirm,
  onClose,
  keepOpen,
  children,
}: {
  title: string;
  /** Says what will happen: "End the lease", not "OK" */
  confirmLabel: string;
  /** "Keep it", where "Cancel" could be read as the action itself */
  dismissLabel?: string;
  /** For what can't be undone */
  danger?: boolean;
  /** Throws an Error with a message for the person if it didn't work */
  onConfirm: () => Promise<void>;
  onClose: () => void;
  /** This step leads to another, so it must not close when done */
  keepOpen?: boolean;
  children: ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const confirm = async () => {
    if (busy) return;
    setBusy(true);
    setError(undefined);
    try {
      await onConfirm();
      if (!keepOpen) onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setBusy(false);
    }
  };

  return (
    <Dialog
      open
      fullWidth
      maxWidth="xs"
      onClose={() => !busy && onClose()}
      aria-labelledby="action-dialog-title"
      slotProps={{
        paper: {
          component: 'form',
          // Our own words, not the browser's, which may be in another language
          ...{ noValidate: true }, // MUI's types don't know it is a form
          onSubmit: (e: FormEvent) => {
            e.preventDefault();
            const missing = (
              e.currentTarget as HTMLElement
            ).querySelector<HTMLElement>(':invalid');
            if (missing) {
              setError('Fill in everything marked with *.');
              missing.focus();
              return;
            }
            void confirm();
          },
        },
      }}
    >
      <DialogTitle id="action-dialog-title">{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          {children}
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions
        disableSpacing
        sx={{
          px: 3,
          pb: 2.5,
          gap: 1,
          // On a narrow phone the buttons stack rather than break their words
          flexWrap: 'wrap-reverse',
          '& > button': { whiteSpace: 'nowrap' },
        }}
      >
        <Button onClick={onClose} disabled={busy}>
          {dismissLabel}
        </Button>
        <Button
          type="submit"
          variant="contained"
          color={danger ? 'error' : 'primary'}
          loading={busy}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
