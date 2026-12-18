import { useState } from 'react';
import {
  Badge,
  Box,
  Button,
  IconButton,
  Popover,
  Stack,
  Typography,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/NotificationsNone';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { formatDate } from '@repo/utils/format';
import { EmptyState, ErrorState } from './states';

const KEY = ['notifications'];

/** The bell: real unread count, latest messages */
export function Notifications() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const queryClient = useQueryClient();
  const { data, error, refetch } = useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const result = await coreService.get<Schema<'NotificationList'>>(
        '/notifications',
        { params: { limit: 10 } },
      );
      if (result.error) throw new Error(result.error);
      return result;
    },
    refetchInterval: 5 * 60_000,
  });
  const readAll = useMutation({
    mutationFn: async () => {
      const result = await coreService.post<object>('/notifications/read-all');
      if (result?.error) throw new Error(result.error);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
  const unread = data?.meta.unread ?? 0;

  return (
    <>
      <IconButton
        aria-label={unread ? `Messages, ${unread} new` : 'Messages'}
        aria-haspopup="dialog"
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        <Badge badgeContent={unread} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': 'Messages',
            variant: 'outlined',
            sx: { width: 400, maxWidth: 'calc(100vw - 32px)' },
          },
        }}
      >
        <Stack
          direction="row"
          sx={{ justifyContent: 'space-between', alignItems: 'center', p: 2 }}
        >
          <Typography variant="h6" component="h2">
            Messages
          </Typography>
          {unread > 0 && (
            <Button
              size="small"
              disabled={readAll.isPending}
              onClick={() => readAll.mutate()}
            >
              Mark all as read
            </Button>
          )}
        </Stack>
        {error && !data ? (
          <ErrorState
            title="We couldn't load your messages"
            message={error.message}
            onRetry={() => void refetch()}
          />
        ) : data?.data.length === 0 ? (
          <EmptyState title="No messages yet">
            We will tell you here about rent, leases and repairs.
          </EmptyState>
        ) : (
          data?.data.map((n) => (
            <Box
              key={n.id}
              sx={{ px: 2, py: 1.5, borderTop: 1, borderColor: 'divider' }}
            >
              <Typography sx={{ fontWeight: n.readAt ? 400 : 700 }}>
                {n.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {formatDate(n.createdAt)}
                {!n.readAt && ' · New'}
              </Typography>
            </Box>
          ))
        )}
      </Popover>
    </>
  );
}
