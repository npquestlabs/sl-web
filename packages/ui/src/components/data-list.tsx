import type { ReactNode } from 'react';
import {
  Box,
  Link as MuiLink,
  Pagination,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { Link } from 'react-router';
import { ErrorState } from './states';

export type Column<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  align?: 'left' | 'right';
  /** For money and dates: never split over two lines */
  oneLine?: boolean;
};

type Props<T extends { id: string }> = {
  /** Names the list for screen readers: "Properties" */
  label: string;
  rows: T[] | undefined;
  /** The first column: the row's name, which links to it */
  title: Column<T> & { to?: (row: T) => string };
  columns: Column<T>[];
  error?: Error | null;
  onRetry?: () => void;
  /** Shown when there are no rows */
  empty: ReactNode;
  paging?: {
    page: number;
    pageSize: number;
    total: number;
    onChange: (page: number) => void;
  };
};

/**
 * Every list in the apps: a table on a computer, cards on a phone (no sideways
 * scrolling). Takes care of loading, empty, failed and pages.
 */
export function DataList<T extends { id: string }>({
  label,
  rows,
  title,
  columns,
  error,
  onRetry,
  empty,
  paging,
}: Props<T>) {
  if (error && !rows) {
    return (
      <Paper variant="outlined">
        <ErrorState
          title="We couldn't load this list"
          message={error.message}
          onRetry={onRetry}
        />
      </Paper>
    );
  }
  if (rows?.length === 0) return <Paper variant="outlined">{empty}</Paper>;

  const name = (row: T) =>
    title.to ? (
      <MuiLink
        component={Link}
        to={title.to(row)}
        underline="hover"
        sx={{
          // The whole row or card is the target, with one real link inside
          '&::after': { content: '""', position: 'absolute', inset: 0 },
        }}
      >
        {title.cell(row)}
      </MuiLink>
    ) : (
      <Typography component="span" sx={{ fontWeight: 600 }}>
        {title.cell(row)}
      </Typography>
    );

  const pages = paging ? Math.ceil(paging.total / paging.pageSize) : 1;

  return (
    <Stack spacing={2}>
      <Paper variant="outlined" aria-busy={!rows} sx={{ overflow: 'hidden' }}>
        <Table aria-label={label} sx={{ display: { xs: 'none', md: 'table' } }}>
          <TableHead>
            <TableRow>
              {[title, ...columns].map((c) => (
                <TableCell
                  key={c.header}
                  align={c.align}
                  sx={{ color: 'text.secondary', fontWeight: 600 }}
                >
                  {c.header}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody sx={{ '& tr:last-child td': { borderBottom: 0 } }}>
            {rows
              ? rows.map((row) => (
                  <TableRow
                    key={row.id}
                    hover={Boolean(title.to)}
                    sx={{ position: 'relative', height: 56 }}
                  >
                    <TableCell sx={{ fontSize: '1rem' }}>{name(row)}</TableCell>
                    {columns.map((c) => (
                      <TableCell
                        key={c.header}
                        align={c.align}
                        sx={{
                          fontSize: '1rem',
                          whiteSpace: c.oneLine ? 'nowrap' : undefined,
                        }}
                      >
                        {c.cell(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : [0, 1, 2, 3].map((i) => (
                  <TableRow key={i} sx={{ height: 56 }}>
                    <TableCell colSpan={columns.length + 1}>
                      <Skeleton />
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>

        <Box
          component="ul"
          aria-label={label}
          sx={{
            display: { xs: 'block', md: 'none' },
            listStyle: 'none',
            m: 0,
            p: 0,
          }}
        >
          {rows
            ? rows.map((row) => (
                <Box
                  component="li"
                  key={row.id}
                  sx={{
                    position: 'relative',
                    p: 2,
                    borderBottom: 1,
                    borderColor: 'divider',
                    '&:last-child': { borderBottom: 0 },
                  }}
                >
                  <Box sx={{ mb: 1, fontSize: '1.0625rem' }}>{name(row)}</Box>
                  {columns.map((c) => (
                    <Stack
                      key={c.header}
                      direction="row"
                      sx={{ justifyContent: 'space-between', gap: 2, py: 0.25 }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        {c.header}
                      </Typography>
                      <Typography
                        component="div"
                        variant="body2"
                        sx={{ textAlign: 'right', overflowWrap: 'anywhere' }}
                      >
                        {c.cell(row)}
                      </Typography>
                    </Stack>
                  ))}
                </Box>
              ))
            : [0, 1, 2].map((i) => (
                <Box component="li" key={i} sx={{ p: 2 }}>
                  <Skeleton width="60%" />
                  <Skeleton />
                </Box>
              ))}
        </Box>
      </Paper>

      {paging && pages > 1 && (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}
        >
          <Typography variant="body2" color="text.secondary">
            {`Showing ${(paging.page - 1) * paging.pageSize + 1} to ${Math.min(
              paging.page * paging.pageSize,
              paging.total,
            )} of ${paging.total}`}
          </Typography>
          <Pagination
            page={paging.page}
            count={pages}
            onChange={(_e, page) => paging.onChange(page)}
            color="primary"
            size="large"
            siblingCount={0}
          />
        </Stack>
      )}
    </Stack>
  );
}
