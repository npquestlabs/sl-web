import { Button, Tab, Tabs } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Link, Outlet, useLocation } from 'react-router';
import { PageHeader } from '@repo/ui/components/page-header';

const LATE = '/dashboard/payments';
const RECEIVED = '/dashboard/payments/received';
const ONLINE = '/dashboard/payments/online';

/** Who is behind, what has come in, and where online rent goes */
export default function PaymentsTabs() {
  const { pathname } = useLocation();
  return (
    <>
      <PageHeader
        title="Payments"
        action={
          <Button
            component={Link}
            to="/dashboard/payments/record"
            variant="contained"
            startIcon={<AddIcon />}
          >
            Record a payment
          </Button>
        }
      />
      <Tabs
        component="nav"
        aria-label="Payments"
        value={[RECEIVED, ONLINE].includes(pathname) ? pathname : LATE}
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab label="Late rent" value={LATE} component={Link} to={LATE} />
        <Tab label="Received" value={RECEIVED} component={Link} to={RECEIVED} />
        <Tab
          label="Paying online"
          value={ONLINE}
          component={Link}
          to={ONLINE}
        />
      </Tabs>
      <Outlet />
    </>
  );
}
