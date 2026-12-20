import preact from '@preact/preset-vite'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

// Optimisasi build:
//  1) CSS di-inline ke <style> -> tidak ada request CSS yang memblokir render pertama
//  2) <link rel="preload" as="fetch"> untuk GET /manga -> data mulai diunduh saat HTML
//     di-parse, paralel dengan unduhan JS (memotong rantai JS -> API)
function optimasiHtml(apiUrl) {
  return {
    name: 'optimasi-html',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        let hasil = html
        if (ctx.bundle) {
          hasil = hasil.replace(
            /<link rel="stylesheet"[^>]*href="\/?([^"]+\.css)"[^>]*>/g,
            (penuh, file) => {
              const aset = ctx.bundle[file]
              if (!aset || aset.type !== 'asset') return penuh
              delete ctx.bundle[file]
              return `<style>${String(aset.source)}</style>`
            },
          )
        }
        const preload = `<link rel="preload" as="fetch" href="${apiUrl}/manga" crossorigin>`
        return hasil.replace('</head>', `    ${preload}\n  </head>`)
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  if (mode === 'production' && !env.VITE_API_URL) {
    // Gagal saat build: tanpa ini bundle production diam-diam memanggil localhost
    throw new Error('VITE_API_URL wajib diisi untuk build production (URL backend, tanpa slash di akhir)')
  }
  const apiUrl = (env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/+$/, '')
  return {
    plugins: [preact(), optimasiHtml(apiUrl)],
    // wouter mengimpor `react`; arahkan ke preact/compat (juga saat test)
    resolve: {
      alias: [
        { find: /^react\/jsx-(dev-)?runtime$/, replacement: 'preact/jsx-runtime' },
        { find: /^react-dom\/test-utils$/, replacement: 'preact/test-utils' },
        { find: /^react-dom$/, replacement: 'preact/compat' },
        { find: /^react$/, replacement: 'preact/compat' },
        // preact/compat sudah menyediakan useSyncExternalStore (shim tidak perlu)
        { find: /^use-sync-external-store\/shim(\/index\.js)?$/, replacement: 'preact/compat' },
      ],
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.js'],
      // wouter memanggil `react`; di-inline agar ikut alias ke preact/compat saat test
      server: { deps: { inline: ['wouter'] } },
    },
  }
})
