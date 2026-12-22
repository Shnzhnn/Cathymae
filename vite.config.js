import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';

const require = createRequire(import.meta.url);
const offlineModules = {
  'react-router-dom': './src/offline/router.jsx',
  recharts: './src/offline/charts.jsx',
};
const alias = {};
if (process.env.FOODIE_OFFLINE_BUILD === '1') {
  for (const [name, path] of Object.entries(offlineModules)) {
    try { require.resolve(name); }
    catch { alias[name] = fileURLToPath(new URL(path, import.meta.url)); }
  }
}
export default defineConfig({ plugins: [react(), tailwind()], resolve: { alias } });
