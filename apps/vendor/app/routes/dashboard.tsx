import BuildIcon from '@mui/icons-material/BuildOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircleOutline';
import PersonIcon from '@mui/icons-material/PersonOutlined';
import { useLoaderData } from 'react-router';
import {
  DashboardLayout,
  PageLoading,
  requireUser,
} from '@repo/ui/components/dashboard-layout';
import { useAuthStore } from '~/store/auth';
import type { Route } from './+types/dashboard';

const nav = [
  {
    label: 'Jobs',
    to: '/dashboard',
    also: ['/dashboard/jobs'],
    icon: <BuildIcon />,
  },
  {
    label: 'Finished',
    to: '/dashboard/finished',
    icon: <CheckCircleIcon />,
  },
  { label: 'My details', to: '/dashboard/details', icon: <PersonIcon /> },
];

export const clientLoader = ({ request }: Route.ClientLoaderArgs) =>
  requireUser(useAuthStore, request);

export const HydrateFallback = PageLoading;

export default function Layout() {
  const user = useLoaderData<typeof clientLoader>();
  return <DashboardLayout store={useAuthStore} user={user} nav={nav} />;
}
