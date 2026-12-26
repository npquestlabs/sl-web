import { AuthLayout } from '@repo/ui/components/auth-layout';
import { ResetPasswordPage } from '@repo/ui/components/auth-reset';
import { useAuthStore } from '~/store/auth';

export default function ResetPassword() {
  return (
    <AuthLayout role="vendor" store={useAuthStore}>
      <ResetPasswordPage />
    </AuthLayout>
  );
}
