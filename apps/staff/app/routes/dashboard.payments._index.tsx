import { useQuery } from '@tanstack/react-query';
import {
  Alert,
  Box,
  Button,
  Link as MuiLink,
  Stack,
  Typography,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircleOutline';
import { Link } from 'react-router';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import { DataList } from '@repo/ui/components/data-list';
import { EmptyState } from '@repo/ui/components/states';
import { formatDate, formatMoney, fullName, plural } from '@repo/utils/format';
import { PAGE_SIZE, useListParams } from '~/components/use-list-params';

// Above the link that covers the whole row
const onTop = { position: 'relative', zIndex: 1 } as const;

export default function LateRentPage() {
  const { page, setPage } = useListParams();
  const { data, error, refetch } = useQuery({
    queryKey: ['leases', 'arrears'],
    queryFn: async () => {
      const result =
        await coreService.get<Schema<'ArrearsList'>>('/leases/arrears');
      if (result.error) throw new Error(result.error);
      return result;
    },
  });
  // The API sends everybody at once, so pages happen here
  const rows = data?.data.map((r) => ({ ...r, id: r.leaseId }));

  return (
    <Stack spacing={2}>
      {data && data.total.leases > 0 && (
        <Alert severity="error">
          {`${formatMoney(data.total.overdue)} is late, on ${plural(data.total.leases, 'lease')}.`}
          {data.total.leases > 1 && ' The most owed comes first.'}
        </Alert>
      )}
      <DataList
        label="Late rent"
        rows={rows?.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
        title={{
          header: 'Tenant',
          cell: (r) => fullName(r.tenant),
          to: (r) => `/dashboard/leases/${r.leaseId}`,
        }}
        columns={[
          {
            header: 'Unit',
            cell: (r) => (
              <>
                {r.unit.label}, {r.complex.name}
                {r.leaseStatus !== 'ACTIVE' && (
                  <Typography variant="body2" color="text.secondary">
                    From an old lease
                  </Typography>
                )}
              </>
            ),
          },
          {
            header: 'Late',
            cell: (r) => formatMoney(r.overdue, r.currency),
            oneLine: true,
          },
          {
            header: 'Since',
            cell: (r) => formatDate(r.overdueSince),
            oneLine: true,
          },
          {
            header: 'Phone',
            cell: (r) =>
              r.tenant.phone ? (
                <MuiLink
                  href={`tel:${r.tenant.phone.replace(/\s/g, '')}`}
                  sx={{ ...onTop, display: 'inline-block', py: 1.25 }}
                >
                  {r.tenant.phone}
                </MuiLink>
              ) : (
                'Not added'
              ),
          },
          {
            header: 'Paid you?',
            cell: (r) => (
              <Box sx={onTop}>
                <Button
                  component={Link}
                  to={`/dashboard/payments/record?lease=${r.leaseId}`}
                  variant="outlined"
                  aria-label={`Record it: a payment from ${fullName(r.tenant)}`}
                >
                  Record it
                </Button>
              </Box>
            ),
          },
        ]}
        error={error}
        onRetry={() => void refetch()}
        empty={
          <EmptyState icon={<CheckCircleIcon />} title="Nobody is late">
            When rent is not paid a few days after it was due, you will see it
            here.
          </EmptyState>
        }
        paging={
          rows && {
            page,
            pageSize: PAGE_SIZE,
            total: rows.length,
            onChange: setPage,
          }
        }
      />
    </Stack>
  );
}
