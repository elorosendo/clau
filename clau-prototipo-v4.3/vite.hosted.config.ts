// V4.3 · Hosted build (HTTPS server): separate JS/CSS/image files instead of one HTML.
// Optional: VITE_MAP_STYLE=<URL of an authorised MapLibre vector style> adds a basemap (its credits come from the style).
// Never put private keys here: a style URL with a key must be a domain-restricted browser key.
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
export default defineConfig({ plugins: [react()], base: './', build: { outDir: 'dist-hosted', assetsInlineLimit: 0 } })
