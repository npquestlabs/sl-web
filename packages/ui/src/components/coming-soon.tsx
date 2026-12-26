import { Paper } from '@mui/material';
import ConstructionIcon from '@mui/icons-material/ConstructionOutlined';
import { PageHeader } from './page-header';
import { EmptyState } from './states';

/** A page that is in the menu but not built yet */
export function ComingSoon({
  title,
  children,
}: {
  title: string;
  children: string;
}) {
  return (
    <>
      <PageHeader title={title} />
      <Paper variant="outlined">
        <EmptyState icon={<ConstructionIcon />} title="Not ready yet">
          {children}
        </EmptyState>
      </Paper>
    </>
  );
}
