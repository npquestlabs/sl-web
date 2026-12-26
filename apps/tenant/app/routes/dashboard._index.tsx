import { useQuery } from '@tanstack/react-query';
import { Button, Paper, Skeleton, Stack } from '@mui/material';
import BuildIcon from '@mui/icons-material/BuildOutlined';
import HomeWorkIcon from '@mui/icons-material/HomeWorkOutlined';
import { Link } from 'react-router';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';
import type { Paginated } from '@repo/types';
import { NextStep } from '@repo/ui/components/next-step';
import { PageHeader } from '@repo/ui/components/page-header';
import { RepairsList } from '@repo/ui/components/repairs-list';
import { Section } from '@repo/ui/components/section';
import { EmptyState, ErrorState } from '@repo/ui/components/states';
import { LandlordContact } from '~/components/landlord-contact';
import { isRunning, owes, place, useMyLeases } from '~/components/my-leases';
import { RentCard } from '~/components/rent-card';
import { useAuthStore } from '~/store/auth';

/** What I owe, what is being fixed, and who to call */
export default function HomePage() {
  // Gone for a moment while logging out
  const user = useAuthStore((s) => s.user);
  const { data: leases, error, refetch } = useMyLeases();
  const name = user?.firstName ?? '';

  if (!leases) {
    return (
      <>
        <PageHeader title={`Hello, ${name}`} />
        {error ? (
          <Paper variant="outlined">
            <ErrorState
              title="We couldn't load your home page"
              message={error.message}
              onRetry={() => void refetch()}
            />
          </Paper>
        ) : (
          <Skeleton variant="rounded" height={200} />
        )}
      </>
    );
  }

  if (leases.length === 0) {
    return (
      <>
        <PageHeader title={`Welcome, ${name}`} />
        <Paper variant="outlined">
          <EmptyState icon={<HomeWorkIcon />} title="No lease yet">
            {`When your landlord adds you, your lease and rent will be here. Make sure they use this email: ${user?.user.email ?? ''}`}
          </EmptyState>
        </Paper>
      </>
    );
  }

  const unsigned = leases.filter((l) => l.status === 'DRAFT');
  const rents = leases.filter(
    (l) => l.status !== 'DRAFT' && (isRunning(l) || owes(l)),
  );
  // The same person may manage more than one of my homes
  const landlords = [
    ...new Map(
      (rents.length ? rents : leases).map((l) => [
        l.landlord.email,
        l.landlord,
      ]),
    ).values(),
  ];

  return (
    <>
      <PageHeader title={`Hello, ${name}`} />
      {unsigned.map((l) => (
        <NextStep
          key={l.id}
          title="Your lease is waiting to be signed"
          text={`${place(l)}. You and your landlord both have to sign it.`}
          actions={
            <Button
              component={Link}
              to={`/dashboard/leases/${l.id}`}
              variant="contained"
            >
              Open the lease
            </Button>
          }
        />
      ))}

      {(rents.length > 0 || unsigned.length === 0) && (
        <Section title="Your rent">
          {rents.length > 0 ? (
            <Stack spacing={1.5}>
              {rents.map((l) => (
                <RentCard key={l.id} lease={l} linkToLease />
              ))}
            </Stack>
          ) : (
            <Paper variant="outlined">
              <EmptyState title="Your lease has ended">
                You do not owe any rent.
              </EmptyState>
            </Paper>
          )}
        </Section>
      )}

      <Repairs />

      <Section
        title={landlords.length > 1 ? 'Your landlords' : 'Your landlord'}
      >
        <Stack spacing={1.5}>
          {landlords.map((l) => (
            <LandlordContact key={l.email} landlord={l} />
          ))}
        </Stack>
      </Section>
    </>
  );
}

function Repairs() {
  const { data, error, refetch } = useQuery({
    queryKey: ['maintenance', 'mine', 'home'],
    queryFn: async () => {
      const result = await coreService.get<Paginated<Schema<'MyReport'>>>(
        '/maintenance/mine',
        { params: { show: 'open', limit: 3 } },
      );
      if (result.error) throw new Error(result.error);
      return result;
    },
  });
  return (
    <Section
      title="Repairs"
      action={
        <Button component={Link} to="/dashboard/maintenance/create">
          Report a problem
        </Button>
      }
    >
      <RepairsList
        repairs={data?.data}
        error={error}
        onRetry={() => void refetch()}
        empty={
          <EmptyState icon={<BuildIcon />} title="Nothing needs fixing">
            If something breaks at home, report it and your landlord will know.
          </EmptyState>
        }
      />
      {data && data.meta.total > data.data.length && (
        <Button component={Link} to="/dashboard/maintenance" sx={{ mt: 1 }}>
          See all repairs
        </Button>
      )}
    </Section>
  );
}
