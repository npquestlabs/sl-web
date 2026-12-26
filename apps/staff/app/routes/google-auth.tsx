import { AuthLayout } from '@repo/ui/components/auth-layout';
import { GoogleAuthPage } from '@repo/ui/components/auth-google';
import { useAuthStore } from '~/store/auth';

export default function GoogleAuth() {
  return (
    <AuthLayout role="staff" store={useAuthStore}>
      <GoogleAuthPage />
    </AuthLayout>
  );
}
