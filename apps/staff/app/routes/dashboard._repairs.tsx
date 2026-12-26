import { Button, Tab, Tabs } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Link, Outlet, useLocation } from 'react-router';
import { PageHeader } from '@repo/ui/components/page-header';

const REPAIRS = '/dashboard/maintenance';
const VENDORS = '/dashboard/vendors';

/** What needs fixing, and the people who fix it */
export default function RepairsTabs() {
  const onVendors = useLocation().pathname === VENDORS;
  return (
    <>
      <PageHeader
        title="Repairs"
        action={
          <Button
            component={Link}
            to={onVendors ? `${VENDORS}/create` : `${REPAIRS}/create`}
            variant="contained"
            startIcon={<AddIcon />}
          >
            {onVendors ? 'Add vendor' : 'Report a problem'}
          </Button>
        }
      />
      <Tabs
        component="nav"
        aria-label="Repairs or vendors"
        value={onVendors ? VENDORS : REPAIRS}
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab label="Repairs" value={REPAIRS} component={Link} to={REPAIRS} />
        <Tab label="Vendors" value={VENDORS} component={Link} to={VENDORS} />
      </Tabs>
      <Outlet />
    </>
  );
}
