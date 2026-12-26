import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const apiTarget = (env.VITE_API_URL || env.VITE_API_ORIGIN || 'https://vibeloom-api.onrender.com').replace(/\/+$/, '');

  return {
    // Relative asset paths work both on the project Pages URL and if this build
    // is hosted at a domain root.
    base: './',
    plugins: [react()],
    server: {
      proxy: {
        '/api/v1': {
          target: apiTarget,
          changeOrigin: true,
          secure: true,
        },
      },
    },
  };
});
