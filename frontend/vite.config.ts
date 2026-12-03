import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    // tailwindcss(): Tailwind v4 rulează ca plugin Vite (nu mai e nevoie de postcss.config)
    plugins: [react(), tailwindcss()],
    resolve: {
      // „@/...” = „src/...” (folosit de componentele shadcn/ui, ex. "@/components/ui/button")
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    define: {
      'process.env.REACT_APP_API_KEY': JSON.stringify(env.REACT_APP_API_KEY),
    },
  };
});
