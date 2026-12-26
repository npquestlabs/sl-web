import HomeIcon from '@mui/icons-material/HomeOutlined';
import ApartmentIcon from '@mui/icons-material/ApartmentOutlined';
import PeopleIcon from '@mui/icons-material/PeopleOutlined';
import PaymentsIcon from '@mui/icons-material/PaymentsOutlined';
import BuildIcon from '@mui/icons-material/BuildOutlined';
import { useLoaderData } from 'react-router';
import {
  DashboardLayout,
  PageLoading,
  requireUser,
} from '@repo/ui/components/dashboard-layout';
import { useAuthStore } from '~/store/auth';
import type { Route } from './+types/dashboard';

const nav = [
  { label: 'Home', to: '/dashboard', icon: <HomeIcon /> },
  {
    label: 'Properties',
    to: '/dashboard/properties',
    icon: <ApartmentIcon />,
  },
  {
    label: 'Tenants',
    to: '/dashboard/tenants',
    also: ['/dashboard/leases'],
    icon: <PeopleIcon />,
  },
  { label: 'Payments', to: '/dashboard/payments', icon: <PaymentsIcon /> },
  {
    label: 'Repairs',
    to: '/dashboard/maintenance',
    also: ['/dashboard/vendors'],
    icon: <BuildIcon />,
  },
];

export const clientLoader = ({ request }: Route.ClientLoaderArgs) =>
  requireUser(useAuthStore, request);

export const HydrateFallback = PageLoading;

export default function Layout() {
  const user = useLoaderData<typeof clientLoader>();
  return <DashboardLayout store={useAuthStore} user={user} nav={nav} />;
}
