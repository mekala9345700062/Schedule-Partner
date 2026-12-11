import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the production build also works when served from a subfolder.
export default defineConfig({
  plugins: [react()],
  base: './',
});
