import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    target: ['es2019', 'chrome80', 'safari13.1', 'firefox74', 'edge80'],
    cssTarget: ['chrome80', 'safari13.1', 'firefox74', 'edge80'],
    chunkSizeWarningLimit: 600,
    modulePreload: false,
  },
});
