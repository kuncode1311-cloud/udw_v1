import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages project sites are served below /<repository>/.
  base: '/udw_v1/',
  plugins: [react()],
})
