import { AcceptInvitePage } from '@repo/ui/components/auth-invite';
import { AuthLayout } from '@repo/ui/components/auth-layout';
import { useAuthStore } from '~/store/auth';

export default function AcceptInvite() {
  return (
    <AuthLayout role="vendor" store={useAuthStore}>
      <AcceptInvitePage role="vendor" />
    </AuthLayout>
  );
}
