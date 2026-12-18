import { useQuery } from '@tanstack/react-query';
import { Paper, Typography } from '@mui/material';
import BuildIcon from '@mui/icons-material/BuildOutlined';
import { coreService } from '@repo/api/coreService';
import type { Paginated } from '@repo/types';
import { PageHeader } from '@repo/ui/components/page-header';
import { Section } from '@repo/ui/components/section';
import { EmptyState } from '@repo/ui/components/states';
import { JobsList, type Job } from '~/components/jobs-list';
import { useAuthStore } from '~/store/auth';

const visit = (j: Job) => new Date(j.scheduledFor ?? 0).getTime();

/** Jobs to answer first, then the visits coming up, soonest first */
export default function JobsPage() {
  // Gone for a moment while logging out
  const name = useAuthStore((s) => s.user?.firstName ?? '');
  const { data, error, refetch } = useQuery({
    queryKey: ['maintenance', 'assigned', 'open'],
    queryFn: async () => {
      const result = await coreService.get<Paginated<Job>>(
        '/maintenance/assigned',
        { params: { show: 'open', limit: 100 } },
      );
      if (result.error) throw new Error(result.error);
      return result;
    },
  });
  const jobs = data?.data;
  const fresh = jobs?.filter((j) => (j.status ?? 'PENDING') === 'PENDING');
  const planned = jobs
    ?.filter((j) => j.status && j.status !== 'PENDING')
    .sort((a, b) => visit(a) - visit(b));

  if (jobs?.length === 0) {
    return (
      <>
        <PageHeader title={`Hello, ${name}`} />
        <Paper variant="outlined">
          <EmptyState icon={<BuildIcon />} title="No jobs right now">
            When a landlord sends you a job, you will see it here, and we will
            email you.
          </EmptyState>
        </Paper>
      </>
    );
  }
  return (
    <>
      <PageHeader title={`Hello, ${name}`} />
      {(!fresh || fresh.length > 0) && (
        <Section title="New jobs to answer">
          <JobsList
            label="New jobs to answer"
            jobs={fresh}
            show={['reported', 'status']}
            error={error}
            onRetry={() => void refetch()}
            empty={null}
          />
        </Section>
      )}
      {planned && planned.length > 0 && (
        <Section title="Your visits">
          <JobsList
            label="Your visits"
            jobs={planned}
            show={['visit', 'price', 'status']}
            empty={null}
          />
        </Section>
      )}
      {data && data.meta.total > data.data.length && (
        <Typography color="text.secondary">
          {`These are the newest ${data.data.length} of your ${data.meta.total} jobs. Finish some to see the others.`}
        </Typography>
      )}
    </>
  );
}
