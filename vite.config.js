import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative asset paths work both on the project Pages URL and if this build
  // is hosted at a domain root.
  base: './',
  plugins: [react()],
});
