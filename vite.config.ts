import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  worker: { format: 'es' },
  plugins: [react(), tailwindcss()],
  // The Monaco editor chunk is large (~720 kB gzipped) but loads only on the playgrounds, after the page shows.
  build: { chunkSizeWarningLimit: 3000 },
})
