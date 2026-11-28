// Writes dist/theme.css from the compiled tokens. Runs after `tsc` in the build script.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildTailwindTheme } from '../dist/css.js';

const outFile = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'theme.css');
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, buildTailwindTheme());
console.log(`design-tokens: wrote ${outFile}`);
