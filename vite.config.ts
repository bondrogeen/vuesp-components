import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import dts from 'vite-plugin-dts';
import * as path from 'path';
import { fileURLToPath } from 'url';
import tailwindcss from '@tailwindcss/vite';

import Components from 'unplugin-vue-components/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => ({
  cacheDir: '.vite',
  plugins: [
    vue(),
    tailwindcss(),
    Components(),
    dts({
      entryRoot: 'src',
      tsconfigPath: path.join(__dirname, 'tsconfig.lib.json'),
    }),
  ],
  resolve: {
    extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue'],
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: './dist',
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    lib: {
      entry: {
        main: path.resolve(__dirname, 'src/index.ts'),
        components: path.resolve(__dirname, 'src/components/index.ts'),
        dashboard: path.resolve(__dirname, 'src/dashboard/index.ts'),
        device: path.resolve(__dirname, 'src/device/index.ts'),
        script: path.resolve(__dirname, 'src/script/index.ts'),
        'script/core': path.resolve(__dirname, 'src/script/core/index.ts'),
        plugins: path.resolve(__dirname, 'src/plugins/index.ts'),
        composables: path.resolve(__dirname, 'src/composables/index.ts'),
        storage: path.resolve(__dirname, 'src/storage/index.ts'),
        helpers: path.resolve(__dirname, 'src/helpers/index.ts'),
        widgets: path.resolve(__dirname, 'src/widgets/index.ts'),
        validate: path.resolve(__dirname, 'src/validate/index.ts'),
      },
      fileName: (format, entryName) => {
        if (entryName === 'main') return `index.${format}.js`;
        return `${entryName}/index.${format}.js`;
      },
      name: 'vuesp-components',
      formats: ['es' as const],
    },
    rollupOptions: {
      treeshake: {
        moduleSideEffects: false,
        propertyReadSideEffects: false,
      },
      external: ['vue'],
      output: {
        inlineDynamicImports: false,
        globals: {
          vue: 'Vue',
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
}));
