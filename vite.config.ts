import { defineConfig, Plugin } from 'vite';
import { resolve } from 'path';
import { rename, rm } from 'fs/promises';

// Custom plugin to flatten output structure
function flattenHtmlOutput(): Plugin {
  return {
    name: 'flatten-html-output',
    closeBundle: async () => {
      try {
        await rename('dist/src/options.html', 'dist/options.html');
        await rm('dist/src', { recursive: true });
      } catch (e) {
        // Ignore if file doesn't exist
      }
    },
  };
}

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        content: resolve(__dirname, 'src/content.ts'),
        options: resolve(__dirname, 'src/options.html'),
      },
      output: {
        entryFileNames: '[name].js',
        assetFileNames: 'content.css',
      },
    },
  },
  plugins: [flattenHtmlOutput()],
});
