import { cpSync, mkdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function dossierRefusals(error: unknown): string[] {
  if (error instanceof AggregateError) return error.errors.flatMap(dossierRefusals);
  return [error instanceof Error ? error.message : String(error)];
}

function contains(parent: string, path: string): boolean {
  const offset = relative(parent, path);
  return offset === '' || (!isAbsolute(offset) && offset !== '..' && !offset.startsWith('..' + sep));
}

function copyEntry(source: string, output: string): void {
  const directories = ['game', 'screenshots'];
  for (const name of directories) {
    const target = join(output, name);
    if (directories.some(directory => {
      const original = join(source, directory);
      return contains(original, target) || contains(target, original);
    })) {
      throw new Error('The output directory overlaps the entry source: ' + target);
    }
  }
  for (const name of directories) {
    const target = join(output, name);
    rmSync(target, { recursive: true, force: true });
    cpSync(join(source, name), target, { recursive: true });
  }
}

try {
  const source = dirname(fileURLToPath(import.meta.url));
  const requested = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
  mkdirSync(requested, { recursive: true });
  const output = realpathSync(requested);
  copyEntry(source, output);
  const dossier = join(output, 'dossier.json');
  rmSync(dossier, { force: true });
  writeFileSync(dossier, buildDossier(output, caps));
} catch (error) {
  for (const refusal of dossierRefusals(error)) console.error(refusal);
  process.exitCode = 1;
}
