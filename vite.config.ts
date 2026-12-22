import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/Personal-Website/', // must match the GitHub repository name
  plugins: [react(), tailwindcss()],
})
