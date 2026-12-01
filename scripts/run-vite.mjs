/**
 * Start Vite from the project's real path.
 * Resolves Windows junctions so dependency pre-bundling does not crash.
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = fs.realpathSync(path.join(scriptDir, '..'));
const viteCli = path.join(projectRoot, 'node_modules', 'vite', 'bin', 'vite.js');
const viteArgs = process.argv.slice(2);

if (!fs.existsSync(viteCli)) {
    console.error(
        'Vite is not installed. Run "npm install" in the project root, then try again.',
    );
    process.exit(1);
}

process.chdir(projectRoot);

const child = spawn(process.execPath, [viteCli, ...viteArgs], {
    cwd: projectRoot,
    stdio: 'inherit',
    env: process.env,
});

child.on('error', (error) => {
    console.error(`Failed to start Vite: ${error.message}`);
    process.exit(1);
});

child.on('exit', (code, signal) => {
    if (signal) {
        process.kill(process.pid, signal);
        return;
    }
    process.exit(code ?? 0);
});
