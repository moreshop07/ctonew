import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/products': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/calculate': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/exchange-rates': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
