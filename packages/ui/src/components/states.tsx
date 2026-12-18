import type { ReactNode } from 'react';
import { Box, Button, Typography } from '@mui/material';
import CloudOffIcon from '@mui/icons-material/CloudOff';

type MessageProps = {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
};

/** Nothing here yet: say why, and offer the next step */
export function EmptyState({ icon, title, children, action }: MessageProps) {
  return (
    <Box sx={{ textAlign: 'center', px: 3, py: 6 }}>
      {icon && (
        <Box
          aria-hidden
          sx={{ color: 'primary.main', mb: 1, '& svg': { fontSize: 48 } }}
        >
          {icon}
        </Box>
      )}
      <Typography variant="h6" component="p">
        {title}
      </Typography>
      {children && (
        <Typography
          color="text.secondary"
          sx={{ mt: 0.5, maxWidth: 420, mx: 'auto' }}
        >
          {children}
        </Typography>
      )}
      {action && <Box sx={{ mt: 3 }}>{action}</Box>}
    </Box>
  );
}

/** Loading failed: what went wrong, and a way to try again */
export function ErrorState({
  title,
  message,
  onRetry,
}: {
  title: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <Box role="alert">
      <EmptyState
        icon={<CloudOffIcon />}
        title={title}
        action={
          onRetry && (
            <Button variant="outlined" onClick={onRetry}>
              Try again
            </Button>
          )
        }
      >
        {message}
      </EmptyState>
    </Box>
  );
}
