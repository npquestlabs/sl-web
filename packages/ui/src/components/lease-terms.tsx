import type { Schema } from '@repo/api/types';
import {
  formatDate,
  formatMoney,
  plural,
  RENT_PERIODS,
} from '@repo/utils/format';
import { DownloadButton } from './download-button';
import { Facts } from './section';

type Lease = Schema<'LeaseOutput'>;

export const RENEWAL: Record<NonNullable<Lease['renewal']>, string> = {
  NONE: 'It ends on the last day',
  BY_AGREEMENT: 'It can be renewed if both agree',
  AUTOMATIC: 'It renews by itself',
};

export const LEAVING_EARLY: Record<
  NonNullable<Lease['earlyTermination']>,
  string
> = {
  NOT_ALLOWED: 'Not allowed',
  ADVANCE_REFUNDED_AFTER_NOTICE:
    'Allowed with notice. Unused advance is returned',
  ADVANCE_FORFEITED: 'Allowed, but the advance is not returned',
};

/** What was agreed, in plain words. Leaves out what the lease doesn't say */
export function LeaseTerms({
  lease,
  viewer,
}: {
  lease: Lease;
  viewer: 'landlord' | 'tenant';
}) {
  const money = (amount: string) => formatMoney(amount, lease.rentCurrency);
  const payer = (p: 'TENANT' | 'LANDLORD') =>
    p.toLowerCase() === viewer
      ? 'You pay'
      : `${p === 'TENANT' ? 'Tenant' : 'Landlord'} pays`;

  const items = [
    { label: 'Starts', value: formatDate(lease.startedAt) },
    { label: 'Ends', value: formatDate(lease.endsAt) },
    {
      label: 'Rent',
      value: `${money(lease.rentAmount)} every ${RENT_PERIODS[lease.rentFrequency].name}`,
    },
    {
      label: 'Rent paid in advance',
      value: lease.advanceMonths
        ? plural(lease.advanceMonths, 'month')
        : 'None',
    },
    {
      label: 'Deposit',
      value:
        Number(lease.depositAmount) > 0
          ? money(lease.depositAmount!) +
            (lease.depositRefundDays
              ? `, returned within ${plural(lease.depositRefundDays, 'day')} of leaving`
              : '')
          : 'None',
    },
    {
      label: 'Notice before leaving',
      value: lease.noticePeriod && plural(lease.noticePeriod, 'day'),
    },
    {
      label: 'Late payment fee',
      value: Number(lease.lateFeeAmount) > 0 && money(lease.lateFeeAmount!),
    },
    {
      label: 'Most people allowed',
      value: lease.maxOccupants,
    },
    {
      label: 'Bills',
      value: lease.utilities
        ?.map((u) => `${u.item}: ${payer(u.payer)}`)
        .join('\n'),
    },
    { label: 'When it ends', value: lease.renewal && RENEWAL[lease.renewal] },
    {
      label: 'Leaving early',
      value: lease.earlyTermination && LEAVING_EARLY[lease.earlyTermination],
    },
    { label: 'House rules', value: lease.houseRules.join('\n') },
    { label: 'Other terms', value: lease.specialTerms },
  ];
  return <Facts items={items.filter((i) => i.value)} />;
}

/** The agreement as a file: a draft until both have signed */
export const AgreementDownload = ({ leaseId }: { leaseId: string }) => (
  <DownloadButton
    path={`/leases/${leaseId}/agreement`}
    fileName="tenancy-agreement.pdf"
    label="Download the agreement (PDF)"
  />
);
