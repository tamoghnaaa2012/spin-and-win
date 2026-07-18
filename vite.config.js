import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
//
// IMPORTANT for GitHub Pages:
// If you deploy to https://<username>.github.io/<repo-name>/  set `base` below
// to '/<repo-name>/'. If you deploy to a custom domain or to
// https://<username>.github.io/ (a "user/organization" page repo), leave it as '/'.
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || '/spin-and-win/',
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          firebase: ['firebase/app', 'firebase/firestore', 'firebase/auth']
        }
      }
    }
  }
});
