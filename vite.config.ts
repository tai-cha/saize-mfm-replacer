import { defineConfig, Plugin } from 'vite';
import { resolve } from 'path';
import { rename, rm } from 'fs/promises';

// Custom plugin to flatten output structure and minify HTML
function flattenHtmlOutput(): Plugin {
  return {
    name: 'flatten-html-output',
    closeBundle: async () => {
      try {
        const srcPath = 'dist/src/options.html';
        const destPath = 'dist/options.html';

        // Read file
        const fs = await import('fs/promises');
        let html = await fs.readFile(srcPath, 'utf-8');

        // Simple HTML minification
        html = html
          .replace(/<!--[\s\S]*?-->/g, '') // Remove comments
          .replace(/\s+/g, ' ')           // Collapse whitespace
          .replace(/>\s+</g, '><')        // Remove whitespace between tags
          .trim();

        // Write to new location
        await fs.writeFile(destPath, html);

        // Remove original directory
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
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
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
