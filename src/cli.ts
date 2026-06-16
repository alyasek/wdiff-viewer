import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { buildDiff, formatDiff, hasChanges } from './diff.ts';

const USAGE = 'Usage: wdiff <left.txt> <right.txt> [--context N]';

function parseContext(value: string | undefined): number {
  if (value === undefined) return 2;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isInteger(parsed) || parsed < 0) {
    throw new Error('--context must be a non-negative integer');
  }
  return parsed;
}

export function run(argv: string[]): number {
  try {
    const { values, positionals } = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        context: { type: 'string', short: 'c' }
      }
    });
    if (positionals.length !== 2) {
      console.error(USAGE);
      return 2;
    }
    const context = parseContext(values.context);
    const left = readFileSync(positionals[0], 'utf8');
    const right = readFileSync(positionals[1], 'utf8');
    const diff = buildDiff(left, right);
    console.log(formatDiff(diff, context));
    return hasChanges(diff) ? 1 : 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    console.error(USAGE);
    return 2;
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = run(process.argv.slice(2));
}
