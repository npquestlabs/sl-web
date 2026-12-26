import HomeIcon from '@mui/icons-material/HomeOutlined';
import DescriptionIcon from '@mui/icons-material/DescriptionOutlined';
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
  { label: 'Lease', to: '/dashboard/leases', icon: <DescriptionIcon /> },
  { label: 'Payments', to: '/dashboard/payments', icon: <PaymentsIcon /> },
  { label: 'Repairs', to: '/dashboard/maintenance', icon: <BuildIcon /> },
];

export const clientLoader = ({ request }: Route.ClientLoaderArgs) =>
  requireUser(useAuthStore, request);

export const HydrateFallback = PageLoading;

export default function Layout() {
  const user = useLoaderData<typeof clientLoader>();
  return <DashboardLayout store={useAuthStore} user={user} nav={nav} />;
}
