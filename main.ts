import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

function validate(line: string): string {
  const bytes = Buffer.byteLength(line, 'utf8');

  if (!line) throw new Error('entry.txt line 1 is empty');
  if (!line.trim()) throw new Error('entry.txt line 1 is only whitespace');
  if (bytes > 280) throw new Error(`entry.txt line 1 exceeds 280 UTF-8 bytes (${bytes})`);
  if (/[\r\n]/.test(line)) throw new Error('entry.txt line 1 contains a newline');
  if (/[\x00-\x1F\x7F]/.test(line)) throw new Error('entry.txt line 1 contains an ASCII control character');

  return line;
}

async function main(): Promise<void> {
  const input = await readFile(new URL('./entry.txt', import.meta.url), 'utf8');
  const line = validate(input.split(/\r?\n/, 1)[0]);
  const bytes = Buffer.byteLength(line, 'utf8');

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  await mkdir(outputDir, { recursive: true });
  const destination = join(outputDir, 'entry.txt');
  const temporary = join(outputDir, `.entry.txt.${process.pid}.${Date.now()}.tmp`);
  await writeFile(temporary, line, 'utf8');
  await rename(temporary, destination);
  process.stderr.write(`${destination} (${bytes} bytes)\n`);
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
