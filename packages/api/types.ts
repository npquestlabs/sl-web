import type { components, paths } from './schema';

/** A named shape from the backend's API docs: `Schema<'Lease'>` */
export type Schema<K extends keyof components['schemas']> =
  components['schemas'][K];

export type { paths } from './schema';

/** One version of a lease sent for signing: who has signed, who is next */
export type Agreement =
  paths['/leases/{leaseId}/agreements']['get']['responses'][200]['content']['application/json'][number];
