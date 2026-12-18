import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [reactRouter(), tsconfigPaths()],
  // Sent to the API as x-client: which app is calling
  define: { 'import.meta.env.VITE_CONSOLE_NAME': JSON.stringify('tenant') },
  // Find every package at startup: one found later reloads the page mid-use
  optimizeDeps: { entries: ['app/**/*.{ts,tsx}'] },
  server: {
    port: 3001,
  },
});
