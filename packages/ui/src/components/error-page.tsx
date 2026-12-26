import { Box, Button, CssBaseline, ThemeProvider } from '@mui/material';
import { isRouteErrorResponse } from 'react-router';
import { theme } from '@repo/utils/theme';
import { EmptyState } from './states';

/** The whole page failed. Brings its own theme: it can show outside the app */
export function ErrorPage({ error }: { error: unknown }) {
  const missing = isRouteErrorResponse(error) && error.status === 404;
  const title = missing
    ? "We can't find that page"
    : 'This page could not be opened';
  let message = 'Please try again. If it keeps happening, tell us about it.';
  if (missing) message = 'It may have been moved or removed.';
  else if (isRouteErrorResponse(error) && error.statusText) {
    message = error.statusText;
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      <Box component="main" sx={{ pt: { xs: 4, sm: 10 } }}>
        <EmptyState
          title={title}
          action={
            <Box
              sx={{
                display: 'flex',
                gap: 1.5,
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}
            >
              {!missing && (
                <Button
                  variant="contained"
                  onClick={() => window.location.reload()}
                >
                  Try again
                </Button>
              )}
              <Button
                variant={missing ? 'contained' : 'outlined'}
                href="/dashboard"
              >
                Go to home
              </Button>
            </Box>
          }
        >
          {message}
        </EmptyState>
        {import.meta.env.DEV && error instanceof Error && (
          <Box component="pre" sx={{ p: 2, overflowX: 'auto' }}>
            {error.stack}
          </Box>
        )}
      </Box>
    </ThemeProvider>
  );
}
