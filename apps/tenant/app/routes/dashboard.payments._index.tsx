import { Button } from '@mui/material';
import PaymentsIcon from '@mui/icons-material/PaymentsOutlined';
import { Link } from 'react-router';
import { PageHeader } from '@repo/ui/components/page-header';
import { EmptyState } from '@repo/ui/components/states';
import { canPay, useMyLeases } from '~/components/my-leases';
import { PaymentsList } from '~/components/payments-list';

export default function PaymentsPage() {
  const { data: leases } = useMyLeases();
  return (
    <>
      <PageHeader
        title="Payments"
        description="What you paid, online or to your landlord directly."
        action={
          leases?.some(canPay) && (
            <Button
              component={Link}
              to="/dashboard/payments/pay"
              variant="contained"
            >
              Pay online
            </Button>
          )
        }
      />
      <PaymentsList
        empty={
          <EmptyState icon={<PaymentsIcon />} title="No payments yet">
            When you pay, you will find your receipts here.
          </EmptyState>
        }
      />
    </>
  );
}
