import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import type { Plugin } from 'vite';

const WORKER = 'sw.js';
/** Not saved in advance: old font format, and the sign-in library that few players need. */
const SKIPPED = [/\.woff$/, /firebase/, /\.map$/, /^sw\.js$/];

/** Which files of a build every player needs offline. */
export function filesToSave(files: readonly string[]): string[] {
  return files.filter((file) => !SKIPPED.some((pattern) => pattern.test(file))).sort();
}

/** Writes the service worker next to the finished build. A new build gets a new version by itself. */
export function offline(): Plugin {
  let outDir = 'dist';
  return {
    name: 'offline',
    apply: 'build',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    closeBundle() {
      const all = readdirSync(outDir, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile())
        .map((entry) => join(entry.parentPath, entry.name).slice(outDir.length + 1).split(sep).join('/'));
      const files = filesToSave(all);
      const worker = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
      const hash = createHash('sha256').update(worker);
      for (const file of files) hash.update(file).update(readFileSync(join(outDir, file)));
      const constants = `const VERSION = ${JSON.stringify(hash.digest('hex').slice(0, 12))};\nconst FILES = ${JSON.stringify(files)};\n`;
      writeFileSync(join(outDir, WORKER), constants + worker);
    },
  };
}
