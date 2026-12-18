import { redirect } from 'react-router';
import type { Route } from './+types/leases.$id._index';

/** The address in rent emails. The page itself is for signed-in tenants */
export const clientLoader = ({ params }: Route.ClientLoaderArgs) =>
  redirect(`/dashboard/leases/${params.id}`);

// Never shown: a route needs a component for its loader to run in the browser
export default function LeaseLink() {
  return null;
}
