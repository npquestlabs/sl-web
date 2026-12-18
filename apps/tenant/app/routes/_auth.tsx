import { AuthLayout } from '@repo/ui/components/auth-layout';
import { useAuthStore } from '~/store/auth';

export default function Layout() {
  return <AuthLayout role="tenant" store={useAuthStore} />;
}
