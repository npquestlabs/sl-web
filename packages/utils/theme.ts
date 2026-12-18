import { createTheme } from '@mui/material/styles';
import type {} from '@mui/material/themeCssVarsAugmentation';

/**
 * The one place colours are defined. Screens use names ("primary.main",
 * "text.secondary"), never hex values, so light and dark both stay right.
 *
 * Teal is for actions and where you are. Amber is an accent: fills and icons,
 * never text on a light background (it can't be read). theme.test.ts checks
 * every text pairing against WCAG AA.
 */
export const lightPalette = {
  primary: {
    main: '#0D6375',
    light: '#4390A1',
    dark: '#094552',
    contrastText: '#FFFFFF',
  },
  secondary: {
    main: '#F2A104',
    light: '#F5B736',
    dark: '#A97002',
    contrastText: '#1A2027',
  },
  success: { main: '#2B7230', contrastText: '#FFFFFF' },
  warning: { main: '#9A5B00', contrastText: '#FFFFFF' },
  error: { main: '#C62828', contrastText: '#FFFFFF' },
  info: { main: '#1565C0', contrastText: '#FFFFFF' },
  background: { default: '#F6F8F9', paper: '#FFFFFF' },
  text: { primary: '#1A2027', secondary: '#54606D' },
  divider: '#DCE2E6',
};

export const darkPalette = {
  primary: {
    main: '#74C3D3',
    light: '#A0DAE6',
    dark: '#4390A1',
    contrastText: '#06262E',
  },
  secondary: {
    main: '#F5B736',
    light: '#F9CF75',
    dark: '#F2A104',
    contrastText: '#1A2027',
  },
  success: { main: '#7FCB86', contrastText: '#0C2A10' },
  warning: { main: '#F5B85C', contrastText: '#2E1D00' },
  error: { main: '#F59A94', contrastText: '#3A0A08' },
  info: { main: '#8ABEF5', contrastText: '#08233F' },
  background: { default: '#151B21', paper: '#1E262E' },
  text: { primary: '#F2F4F5', secondary: '#AEB9C4' },
  divider: '#36414C',
};

/** Follows the device's light or dark setting by itself */
export const theme = createTheme({
  cssVariables: true,
  colorSchemes: {
    light: { palette: lightPalette },
    dark: { palette: darkPalette },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily:
      '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 700, fontSize: '1.625rem', lineHeight: 1.25 },
    h5: { fontWeight: 700, fontSize: '1.25rem' },
    h6: { fontWeight: 600, fontSize: '1.0625rem' },
    body2: { fontSize: '0.9375rem' },
    button: { textTransform: 'none', fontWeight: 600, fontSize: '1rem' },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      // 44px: big enough for a thumb
      styleOverrides: { root: { minHeight: 44, paddingInline: 20 } },
    },
    MuiIconButton: {
      styleOverrides: { root: { minWidth: 44, minHeight: 44 } },
    },
    MuiTextField: { defaultProps: { fullWidth: true } },
    MuiCard: { defaultProps: { variant: 'outlined' } },
    MuiTab: { styleOverrides: { root: { minHeight: 48 } } },
    MuiLink: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiCssBaseline: {
      styleOverrides: (t) => ({
        ':focus-visible': {
          outline: `3px solid ${t.vars.palette.primary.main}`,
          outlineOffset: 2,
        },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            animationDuration: '0.01ms !important',
            transitionDuration: '0.01ms !important',
          },
        },
      }),
    },
  },
});
