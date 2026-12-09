import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
process.chdir(root);
await build();
await build({
  configFile: false,
  plugins: [react()],
  build: {
    ssr: 'src/entry-server.jsx',
    outDir: '.ssr',
    emptyOutDir: true,
    rollupOptions: { output: { entryFileNames: 'entry-server.mjs' } },
  },
});
const { renderDocument } = await import(pathToFileURL(path.join(root, '.ssr/entry-server.mjs')));
const file = path.join(root, 'dist/index.html');
const template = await readFile(file, 'utf8');
if (!template.includes('<!--APP_HTML-->')) throw new Error('Missing prerender placeholder.');
await writeFile(file, renderDocument(template));
console.log('Built React components and prerendered the complete original document.');
