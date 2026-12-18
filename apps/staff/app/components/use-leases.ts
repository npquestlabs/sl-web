import { useQuery } from '@tanstack/react-query';
import { coreService } from '@repo/api/coreService';
import type { Schema } from '@repo/api/types';

/** Every lease the landlord has. The API sends them all at once */
export const useLeases = () =>
  useQuery({
    queryKey: ['leases', 'list'],
    queryFn: async () => {
      const result = await coreService.get<Schema<'LeaseDetail'>[]>('/leases');
      if (result.error) throw new Error(result.error);
      return result;
    },
  });

/** What has been paid and what is owed on one lease */
export const useBalance = (leaseId: string) =>
  useQuery({
    queryKey: ['leases', 'balance', leaseId],
    enabled: Boolean(leaseId),
    queryFn: async () => {
      const result = await coreService.get<Schema<'LeaseBalance'>>(
        `/leases/${leaseId}/balance`,
      );
      if (result.error) throw new Error(result.error);
      return result;
    },
  });
