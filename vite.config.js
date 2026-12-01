/**
 * Vite config. Paths come from this file's location (realpath for junctions).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const configDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = fs.realpathSync(configDir);

export default defineConfig({
    root: projectRoot,
    publicDir: 'public',
    base: '/',
    cacheDir: path.join(projectRoot, 'node_modules', '.vite'),
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        sourcemap: false,
    },
    server: {
        open: false,
        host: '127.0.0.1',
        port: 5173,
        strictPort: false,
    },
    preview: {
        host: '127.0.0.1',
        port: 4173,
        strictPort: false,
    },
    resolve: {
        preserveSymlinks: true,
    },
    optimizeDeps: {
        include: [
            'bootstrap',
            'bootstrap/dist/js/bootstrap.bundle.min.js',
        ],
    },
});
