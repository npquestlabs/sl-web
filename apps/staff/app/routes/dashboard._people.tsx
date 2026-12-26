import { Button, Tab, Tabs } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Link, Outlet, useLocation } from 'react-router';
import { PageHeader } from '@repo/ui/components/page-header';

const TENANTS = '/dashboard/tenants';
const LEASES = '/dashboard/leases';

/** Tenants, and the leases they signed, side by side */
export default function TenantsTabs() {
  const onLeases = useLocation().pathname === LEASES;
  return (
    <>
      <PageHeader
        title="Tenants"
        action={
          <Button
            component={Link}
            to={onLeases ? `${LEASES}/create` : `${TENANTS}/create`}
            variant="contained"
            startIcon={<AddIcon />}
          >
            {onLeases ? 'New lease' : 'Add tenant'}
          </Button>
        }
      />
      <Tabs
        component="nav"
        aria-label="Tenants or leases"
        value={onLeases ? LEASES : TENANTS}
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab label="Tenants" value={TENANTS} component={Link} to={TENANTS} />
        <Tab label="Leases" value={LEASES} component={Link} to={LEASES} />
      </Tabs>
      <Outlet />
    </>
  );
}
