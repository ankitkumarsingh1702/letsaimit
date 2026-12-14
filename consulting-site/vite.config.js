import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { pageForPath } from './src/gallery/page-navigation.js';

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    {
      name: 'preserve-portfolio-document',
      transformIndexHtml: {
        order: 'post',
        async handler(html, context) {
          // Insert the original stylesheet after Vite's transforms. It is copied
          // unchanged from public/style.css rather than rebundled or minified.
          let result = html.replace(
            '<!--PRESERVED_STYLESHEET-->',
            '<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/editorial.css"><link rel="stylesheet" href="/experience-editorial.css"><link rel="stylesheet" href="/experience-gallery.css">',
          );
          if (context.server) {
            const { renderDocument } = await context.server.ssrLoadModule('/src/entry-server.jsx');
            const pathname = new URL(context.originalUrl || context.path || '/', 'http://localhost').pathname;
            result = renderDocument(result, pageForPath(pathname));
          }
          return result;
        },
      },
    },
  ],
  build: { assetsDir: 'react-assets' },
});
