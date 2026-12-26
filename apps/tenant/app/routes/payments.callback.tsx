import { redirect } from 'react-router';
import type { Route } from './+types/payments.callback';

/** Where Paystack sends people back to, paid or not */
export const clientLoader = ({ request }: Route.ClientLoaderArgs) => {
  const reference = new URL(request.url).searchParams.get('reference');
  return redirect(
    reference
      ? `/dashboard/payments/done?reference=${encodeURIComponent(reference)}`
      : '/dashboard/payments',
  );
};

// Never shown: a route needs a component for its loader to run in the browser
export default function PaymentReturn() {
  return null;
}
