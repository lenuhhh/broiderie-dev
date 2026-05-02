import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },

  server: {
    port: 5173,
    host: true,
  },

  build: {
    // Target modern browsers (smaller, faster bundles)
    target: 'es2020',

    // Increase chunk size warning threshold
    chunkSizeWarningLimit: 600,

    // Enable CSS code splitting
    cssCodeSplit: true,

    // Source maps for production debugging (disable for max perf)
    sourcemap: false,

    // Rollup options for manual code splitting
    rollupOptions: {
      output: {
        // Manual chunks — split vendor libs for better caching
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) return 'vendor-react'
            if (id.includes('framer-motion')) return 'vendor-motion'
            if (id.includes('@supabase')) return 'vendor-supabase'
            if (id.includes('lucide-react') || id.includes('clsx') || id.includes('react-hook-form') || id.includes('react-hot-toast')) return 'vendor-ui'
            if (id.includes('zustand')) return 'vendor-state'
            if (id.includes('date-fns') || id.includes('react-intersection-observer')) return 'vendor-utils'
          }
        },

        // Asset naming for cache busting
        assetFileNames: 'assets/[name]-[hash][extname]',
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
      },
    },

    // Minification
    minify: 'oxc',

    // Optimize dependencies
    reportCompressedSize: true,
  },

  // Optimize dep pre-bundling
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'framer-motion',
      'lucide-react',
      'zustand',
      'clsx',
      'react-intersection-observer',
    ],
    exclude: ['@supabase/supabase-js'],
  },

  // Enable CSS preprocessing
  css: {
    devSourcemap: true,
    preprocessorOptions: {},
  },
})
