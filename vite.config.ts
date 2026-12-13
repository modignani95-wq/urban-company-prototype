import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react()],
    // Default '/' works on Vercel, local preview, and custom domains.
    // Set GITHUB_PAGES=true when building specifically for GitHub Pages subpath.
    base: env.GITHUB_PAGES === 'true' ? '/urban-company-prototype/' : '/',
  };
});
