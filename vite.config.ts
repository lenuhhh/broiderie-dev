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
        manualChunks: {
          // React core — rarely changes, long cache
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],

          // Framer Motion — large but cacheable
          'vendor-motion': ['framer-motion'],

          // Supabase — separate since it's auth/data
          'vendor-supabase': ['@supabase/supabase-js'],

          // UI utilities
          'vendor-ui': ['lucide-react', 'clsx', 'react-hook-form', 'react-hot-toast'],

          // State
          'vendor-state': ['zustand'],

          // Utilities
          'vendor-utils': ['date-fns', 'react-intersection-observer'],
        },

        // Asset naming for cache busting
        assetFileNames: 'assets/[name]-[hash][extname]',
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
      },
    },

    // Minification
    minify: 'esbuild',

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
