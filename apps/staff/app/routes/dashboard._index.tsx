import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Button,
  Card,
  CardActionArea,
  Grid,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import ApartmentIcon from '@mui/icons-material/ApartmentOutlined';
import BuildIcon from '@mui/icons-material/BuildOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircleOutline';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import EventBusyIcon from '@mui/icons-material/EventBusyOutlined';
import PaymentsIcon from '@mui/icons-material/PaymentsOutlined';
import PhoneIcon from '@mui/icons-material/PhoneAndroidOutlined';
import { Link } from 'react-router';
import { coreService } from '@repo/api/coreService';
import type { StaffSummary } from '@repo/types';
import { PageHeader } from '@repo/ui/components/page-header';
import { Section } from '@repo/ui/components/section';
import { EmptyState, ErrorState } from '@repo/ui/components/states';
import { formatMoney, plural } from '@repo/utils/format';
import { usePayout } from '~/components/use-payout';
import { useAuthStore } from '~/store/auth';

type Task = { icon: ReactNode; title: string; detail: string; to: string };

/** What needs the landlord today, most urgent first */
function tasks(s: StaffSummary, noPayout: boolean): Task[] {
  const list: (Task | false)[] = [
    s.leasesInArrears > 0 && {
      icon: <PaymentsIcon color="error" />,
      title: `${formatMoney(s.totalArrears)} rent is late`,
      detail: `On ${plural(s.leasesInArrears, 'lease')}`,
      to: '/dashboard/payments',
    },
    s.pendingMaintenanceRequests > 0 && {
      icon: <BuildIcon color="warning" />,
      title: `${plural(s.pendingMaintenanceRequests, 'repair')} waiting`,
      detail: 'Reported but not started',
      to: '/dashboard/maintenance',
    },
    s.unitsWithExpiredLeases > 0 && {
      icon: <EventBusyIcon color="warning" />,
      title: `${plural(s.unitsWithExpiredLeases, 'unit')} with a lease that ended`,
      detail: 'Renew the lease or find a new tenant',
      to: '/dashboard/leases?show=EXPIRED',
    },
    noPayout &&
      s.activeTenants > 0 && {
        icon: <PhoneIcon color="primary" />,
        title: 'Let your tenants pay online',
        detail: 'Say where the rent should go: mobile money or a bank',
        to: '/dashboard/payments/online',
      },
  ];
  return list.filter((t) => t !== false);
}

export default function HomePage() {
  // Gone for a moment while logging out
  const name = useAuthStore((s) => s.user?.firstName ?? '');
  const { data: payout } = usePayout();
  const { data, error, refetch } = useQuery({
    queryKey: ['summary'],
    queryFn: async () => {
      const result = await coreService.get<StaffSummary>('/staff/summary');
      if (result.error) throw new Error(result.error);
      return result;
    },
  });

  if (error && !data) {
    return (
      <Paper variant="outlined">
        <ErrorState
          title="We couldn't load your home page"
          message={error.message}
          onRetry={() => void refetch()}
        />
      </Paper>
    );
  }

  if (data?.totalComplexes === 0) {
    return (
      <>
        <PageHeader title={`Welcome, ${name}`} />
        <Paper variant="outlined">
          <EmptyState
            icon={<ApartmentIcon />}
            title="Start by adding a property"
            action={
              <Button
                component={Link}
                to="/dashboard/properties/complexes/create"
                variant="contained"
                size="large"
              >
                Add your first property
              </Button>
            }
          >
            A property is a building or compound you rent out. After that you
            can add its rooms, flats or houses.
          </EmptyState>
        </Paper>
      </>
    );
  }

  const todo = data && tasks(data, payout === null);
  return (
    <>
      <PageHeader title={`Hello, ${name}`} />

      <Section title="Needs your attention">
        {!todo ? (
          <Skeleton variant="rounded" height={88} />
        ) : todo.length === 0 ? (
          <Paper variant="outlined" sx={{ p: 2.5 }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <CheckCircleIcon color="success" />
              <Typography>Nothing right now. All is in order.</Typography>
            </Stack>
          </Paper>
        ) : (
          <Stack spacing={1.5}>
            {todo.map((t) => (
              <Card key={t.title}>
                <CardActionArea
                  component={Link}
                  to={t.to}
                  sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}
                >
                  {t.icon}
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography sx={{ fontWeight: 700 }}>{t.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {t.detail}
                    </Typography>
                  </Box>
                  <ChevronRightIcon sx={{ color: 'text.secondary' }} />
                </CardActionArea>
              </Card>
            ))}
          </Stack>
        )}
      </Section>

      <Section title="Your properties">
        <Grid container spacing={1.5}>
          {(
            [
              ['Properties', data?.totalComplexes, 'complexes'],
              ['Units', data?.totalUnits, 'units'],
              ['Rented', data?.activeTenants, 'units'],
            ] as const
          ).map(([label, value, page]) => (
            <Grid key={label} size={4}>
              <Card>
                <CardActionArea
                  component={Link}
                  to={`/dashboard/properties/${page}`}
                  sx={{ p: 2 }}
                >
                  <Typography variant="h4" component="p">
                    {value ?? <Skeleton width={32} />}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {label}
                  </Typography>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Section>
    </>
  );
}
