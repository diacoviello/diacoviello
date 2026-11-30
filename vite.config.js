import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import { cloudflare } from "@cloudflare/vite-plugin";
import contentAdmin from './tools/content-admin-plugin.js'

// https://vite.dev/config/
export default defineConfig({
  // Served at the apex domain root (diacoviello.com), so base is '/'.
  // If you ever host under username.github.io/<repo>/, change this to '/<repo>/'.
  base: '/',
  // contentAdmin powers the local /admin page (dev server only). It's listed
  // before cloudflare() so its /__admin routes are handled first.
  plugins: [contentAdmin(), react(), cloudflare()],
})
