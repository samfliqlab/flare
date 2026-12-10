import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site from /<repo>/. The deploy workflow sets BASE_PATH.
const base = process.env.BASE_PATH ?? '/flare/';

export default defineConfig({
  base,
  plugins: [react()],
  test: { environment: 'node' },
});
