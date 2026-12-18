import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { rollupOptions: { output: { manualChunks: { supabase: ['@supabase/supabase-js'], radix: ['@radix-ui/react-dialog','@radix-ui/react-select','@radix-ui/react-alert-dialog'] } } } },
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
});
