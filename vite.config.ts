import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: './' makes the build work from any sub-path (e.g. GitHub Pages /campus-compass/).
export default defineConfig({
  base: './',
  plugins: [react()],
})
