import { ErrorPage } from '@repo/ui/components/error-page';
import type { Route } from './+types/root';

export { App as default, Layout, links } from '@repo/ui/components/document';

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return <ErrorPage error={error} />;
}
