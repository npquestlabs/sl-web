import { Button, Tab, Tabs } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Link, Outlet, useLocation } from 'react-router';
import { PageHeader } from '@repo/ui/components/page-header';

const PROPERTIES = '/dashboard/properties/complexes';
const UNITS = '/dashboard/properties/units';

/** Properties, and all their units, side by side */
export default function PropertiesTabs() {
  const onUnits = useLocation().pathname === UNITS;
  return (
    <>
      <PageHeader
        title="Properties"
        action={
          <Button
            component={Link}
            to={`${onUnits ? UNITS : PROPERTIES}/create`}
            variant="contained"
            startIcon={<AddIcon />}
          >
            {onUnits ? 'Add unit' : 'Add property'}
          </Button>
        }
      />
      <Tabs
        component="nav"
        aria-label="Properties or units"
        value={onUnits ? UNITS : PROPERTIES}
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab
          label="Properties"
          value={PROPERTIES}
          component={Link}
          to={PROPERTIES}
        />
        <Tab label="All units" value={UNITS} component={Link} to={UNITS} />
      </Tabs>
      <Outlet />
    </>
  );
}
