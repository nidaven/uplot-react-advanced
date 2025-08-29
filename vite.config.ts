import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import dts from 'vite-plugin-dts'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    global: 'window',
  },
  plugins: [
    tailwindcss(),
    react(),
    dts({
      insertTypesEntry: true,
    }),
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  // build: {
  //   lib: {
  //     entry: resolve(__dirname, 'src/index.ts'),
  //     name: 'UPlotReactAdvanced',
  //     formats: ['es', 'umd'],
  //     fileName: (format) => `uplot-react-advanced.${format}.js`,
  //   },
  //   rollupOptions: {
  //     external: ['react', 'react-dom', 'uplot'],
  //     output: {
  //       globals: {
  //         react: 'React',
  //         'react-dom': 'ReactDOM',
  //         uplot: 'uPlot',
  //       },
  //     },
  //   },
  // },
})