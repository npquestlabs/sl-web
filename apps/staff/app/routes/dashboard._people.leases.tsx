import { Button, MenuItem, Stack, TextField } from '@mui/material';
import DescriptionIcon from '@mui/icons-material/DescriptionOutlined';
import { Link, useSearchParams } from 'react-router';
import { EmptyState } from '@repo/ui/components/states';
import { LeasesList } from '~/components/leases-list';
import { SearchBox } from '~/components/search-box';
import { useLeases } from '~/components/use-leases';
import { PAGE_SIZE, useListParams } from '~/components/use-list-params';

const SHOW = {
  ALL: 'All leases',
  ACTIVE: 'Rented now',
  DRAFT: 'Being prepared',
  EXPIRED: 'Ended, not renewed',
  OLD: 'Past leases',
} as const;

export default function LeasesPage() {
  const { search, setSearch, filter, page, setPage } = useListParams();
  const [params, setParams] = useSearchParams();
  const asked = params.get('show') ?? 'ALL';
  const show = asked in SHOW ? asked : 'ALL';

  const { data, error, refetch } = useLeases();

  // The API sends every lease at once, so searching and pages happen here
  const found = data?.filter((l) => {
    const status = l.status ?? 'ACTIVE';
    const fits =
      show === 'ALL' ||
      show === status ||
      (show === 'OLD' && ['RENEWED', 'TERMINATED'].includes(status));
    const words = [
      l.tenant.firstName,
      l.tenant.lastName,
      l.unit.label,
      l.unit.complex.name,
    ].join(' ');
    return fits && words.toLowerCase().includes(filter.trim().toLowerCase());
  });

  return (
    <>
      <Stack direction={{ sm: 'row' }} sx={{ columnGap: 2 }}>
        <SearchBox
          label="Search by tenant, unit or property"
          value={search}
          onChange={setSearch}
        />
        <TextField
          select
          size="small"
          label="Show"
          value={show}
          onChange={(e) =>
            setParams((p) => {
              p.set('show', e.target.value);
              p.delete('page');
              return p;
            })
          }
          sx={{ maxWidth: { sm: 220 }, mb: 2 }}
        >
          {Object.entries(SHOW).map(([value, label]) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <LeasesList
        named="tenant"
        leases={found?.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
        error={error}
        onRetry={() => void refetch()}
        empty={
          data?.length ? (
            <EmptyState title="No leases match">
              Try another word, or show all leases.
            </EmptyState>
          ) : (
            <EmptyState
              icon={<DescriptionIcon />}
              title="No leases yet"
              action={
                <Button
                  component={Link}
                  to="/dashboard/leases/create"
                  variant="contained"
                >
                  Prepare your first lease
                </Button>
              }
            >
              A lease says who rents which unit, for how long and for how much.
            </EmptyState>
          )
        }
        paging={
          found && {
            page,
            pageSize: PAGE_SIZE,
            total: found.length,
            onChange: setPage,
          }
        }
      />
    </>
  );
}
