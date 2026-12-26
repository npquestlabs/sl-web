import { MenuItem, TextField } from '@mui/material';
import PaymentsIcon from '@mui/icons-material/PaymentsOutlined';
import { useSearchParams } from 'react-router';
import { EmptyState } from '@repo/ui/components/states';
import { PaymentsList } from '~/components/payments-list';
import { PAGE_SIZE, useListParams } from '~/components/use-list-params';

const SHOW = {
  COMPLETED: 'Received',
  PENDING: 'Started online, not finished',
  FAILED: 'Did not go through',
  CANCELED: 'Cancelled by you',
} as const;

export default function ReceivedPage() {
  const { page, setPage } = useListParams();
  const [params, setParams] = useSearchParams();
  const asked = params.get('show') ?? 'COMPLETED';
  const status = asked in SHOW ? asked : 'COMPLETED';

  return (
    <>
      <TextField
        select
        size="small"
        label="Show"
        value={status}
        onChange={(e) =>
          setParams((p) => {
            p.set('show', e.target.value);
            p.delete('page');
            return p;
          })
        }
        sx={{ maxWidth: { sm: 280 }, mb: 2 }}
      >
        {Object.entries(SHOW).map(([value, label]) => (
          <MenuItem key={value} value={value}>
            {label}
          </MenuItem>
        ))}
      </TextField>
      <PaymentsList
        named="tenant"
        filter={{ status }}
        page={page}
        pageSize={PAGE_SIZE}
        setPage={setPage}
        empty={
          status === 'COMPLETED' ? (
            <EmptyState icon={<PaymentsIcon />} title="No payments yet">
              When a tenant pays you, record it here. You can then see who still
              owes, and give a receipt.
            </EmptyState>
          ) : (
            <EmptyState title="There are none">
              {status === 'CANCELED'
                ? 'Payments you recorded by mistake and cancelled show here.'
                : 'Online payments that were not finished show here.'}
            </EmptyState>
          )
        }
      />
    </>
  );
}
