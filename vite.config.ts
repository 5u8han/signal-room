import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const root = fileURLToPath(new URL('.', import.meta.url))
const pages = ['index', 'experience', 'skills', 'music']

/** Put the tiny theme resolver in the head of every page so the right theme paints first. */
function inlineThemeBoot(): Plugin {
  return {
    name: 'inline-theme-boot',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const code = readFileSync(join(root, 'src', 'lib', 'theme-boot.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').trim()
        return html.replace('<!--theme-boot-->', `<script>${code}</script>`)
      },
    },
  }
}

/** Ask for the three fonts every headline uses as soon as the HTML arrives, so they are ready for the first paint
 *  and the big words never reflow when the font lands. */
function preloadFonts(): Plugin {
  const wanted = [/geist-latin-wght-normal/, /instrument-serif-latin-400-normal/, /instrument-serif-latin-400-italic/]
  // The hero's name is set in Carlito Bold, and only the home page has a hero.
  const homeOnly = [/carlito-latin-700-normal/]
  return {
    name: 'preload-fonts',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html
        const isHome = /(^|\/)index\.html$/.test(ctx.path)
        const tags = Object.keys(ctx.bundle)
          .filter((file) => wanted.some((pattern) => pattern.test(file)) || (isHome && homeOnly.some((pattern) => pattern.test(file))))
          .map((file) => ({
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '', href: `./${file}` },
            injectTo: 'head-prepend' as const,
          }))
        return { html, tags }
      },
    },
  }
}

export default defineConfig({
  // Relative URLs keep the site working from any path (Cloudflare, a preview host, a sub-folder).
  base: './',
  plugins: [react(), tailwindcss(), inlineThemeBoot(), preloadFonts()],
  resolve: { alias: { '@': join(root, 'src') } },
  build: {
    outDir: 'dist',
    assetsDir: 'build',
    emptyOutDir: true,
    rolldownOptions: {
      input: Object.fromEntries(pages.map((page) => [page, join(root, `${page}.html`)])),
    },
  },
  server: { port: 5173, proxy: { '/api': 'http://127.0.0.1:4320' } },
  ssr: { noExternal: ['motion', 'motion-dom', 'motion-utils'] },
})
