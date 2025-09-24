import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import jsconfigPaths from 'vite-jsconfig-paths';
import { viteStaticCopy } from 'vite-plugin-static-copy';
// ----------------------------------------------------------------------

export default defineConfig({
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        {
          src: '_redirects',
          dest: '.'
        }
      ]
    }),
    jsconfigPaths()
  ],
  // https://github.com/jpuri/react-draft-wysiwyg/issues/1317
  base: '/', // Base configurada para Netlify, asegura que coincida con la subruta.
  define: {
    global: 'window'
  },
  resolve: {
    alias: [
      {
        find: /^~(.+)/,
        replacement: path.join(process.cwd(), 'node_modules/$1')
      },
      {
        find: /^src(.+)/,
        replacement: path.join(process.cwd(), 'src/$1')
      }
    ]
  },
  server: {
    // Configuración para desarrollo local
    open: true,
    port: 3000,
    proxy: {
      '/agc': {
        target: process.env.VITE_VICI,
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/agc/, '') // Ajuste de la ruta
      }
    }
  },
  preview: {
    // Configuración para vista previa local de producción
    open: true,
    port: 3000
  },
  build: {
    outDir: 'dist', // Asegura que el build se genere en la carpeta correcta
    chunkSizeWarningLimit: 1500, // Aumenta el límite de advertencia para chunks
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: [
            'react',
            'react-dom',
            'react-draft-wysiwyg',
            '@mui/material',
            '@mui/icons-material',
            'sweetalert2' // Agrupa librerías grandes
          ]
        }
      }
    }
  },
  // Configuración para Netlify SPA redirects
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-draft-wysiwyg','sweetalert2','draft-js', 'immutable']
  }
});
