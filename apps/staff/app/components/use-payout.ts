import { useQuery } from '@tanstack/react-query';
import { coreService, type CoreFailure } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';

export type Payout = Schema<'PayoutAccount'>;

/** Where my online rent is paid, or null if I haven't said yet */
export const usePayout = () =>
  useQuery({
    queryKey: ['payout'],
    queryFn: async () => {
      const result = await coreService.get<Payout>('/payouts/account');
      if (!result.error) return result;
      const failure = result as unknown as CoreFailure;
      if (failure.status === 404) return null;
      throw new Error(failure.error);
    },
  });
