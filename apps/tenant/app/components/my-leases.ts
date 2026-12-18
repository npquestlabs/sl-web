import { useQuery } from '@tanstack/react-query';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';

export type MyLease = Schema<'TenantLease'>;

/** Every lease I have or had, with what I owe: where I live now comes first */
export const useMyLeases = () =>
  useQuery({
    queryKey: ['leases', 'mine'],
    queryFn: async () => {
      const result = await coreService.get<MyLease[]>('/leases/mine');
      if (result.error) throw new Error(result.error);
      return result;
    },
  });

export const place = (l: {
  unit: { label: string; complex: { name: string } };
}) => `${l.unit.label}, ${l.unit.complex.name}`;

/** Still going. Renewed early, the old lease runs to its last day */
export const isRunning = (l: MyLease) =>
  (l.status ?? 'ACTIVE') === 'ACTIVE' ||
  (l.status === 'RENEWED' && new Date(l.endsAt) > new Date());

export const owes = (l: MyLease) =>
  l.status !== 'DRAFT' && Number(l.rent.dueNow) > 0;

/** A lease that is over takes only what is still owed on it */
export const canPay = (l: MyLease) =>
  l.canPayOnline && (owes(l) || (isRunning(l) && Boolean(l.rent.nextPayment)));
