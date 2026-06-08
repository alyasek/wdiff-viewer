export type DiffOp = 'equal' | 'insert' | 'delete';

export interface DiffToken {
  readonly text: string;
  readonly op: DiffOp;
}

interface DiffRange {
  readonly start: number;
  readonly end: number;
}

export function tokenize(text: string): string[] {
  const matches = text.match(/[\p{L}\p{N}_']+/gu);
  return matches ?? [];
}

export function buildDiff(leftText: string, rightText: string): DiffToken[] {
  const left = tokenize(leftText);
  const right = tokenize(rightText);
  const rows = left.length + 1;
  const cols = right.length + 1;
  const table: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      if (left[i - 1] === right[j - 1]) {
        table[i][j] = table[i - 1][j - 1] + 1;
      } else {
        table[i][j] = Math.max(table[i - 1][j], table[i][j - 1]);
      }
    }
  }

  const result: DiffToken[] = [];
  let i = left.length;
  let j = right.length;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && left[i - 1] === right[j - 1]) {
      result.unshift({ text: left[i - 1], op: 'equal' });
      i -= 1;
      j -= 1;
    } else if (j > 0 && (i === 0 || table[i][j - 1] >= table[i - 1][j])) {
      result.unshift({ text: right[j - 1], op: 'insert' });
      j -= 1;
    } else {
      result.unshift({ text: left[i - 1], op: 'delete' });
      i -= 1;
    }
  }

  return result;
}

export function hasChanges(tokens: DiffToken[]): boolean {
  return tokens.some((token) => token.op !== 'equal');
}

function collectRanges(tokens: DiffToken[], context: number): DiffRange[] {
  const ranges: DiffRange[] = [];
  for (let index = 0; index < tokens.length; index += 1) {
    if (tokens[index].op === 'equal') continue;
    const start = Math.max(0, index - context);
    const end = Math.min(tokens.length - 1, index + context);
    const previous = ranges[ranges.length - 1];
    if (previous !== undefined && start <= previous.end + 1) {
      ranges[ranges.length - 1] = { start: previous.start, end: Math.max(previous.end, end) };
    } else {
      ranges.push({ start, end });
    }
  }
  return ranges;
}

function renderRange(tokens: DiffToken[]): string {
  const parts: string[] = [];
  let index = 0;
  while (index < tokens.length) {
    const op = tokens[index].op;
    const words: string[] = [];
    while (index < tokens.length && tokens[index].op === op) {
      words.push(tokens[index].text);
      index += 1;
    }
    if (op === 'equal') {
      parts.push(words.join(' '));
    } else if (op === 'delete') {
      parts.push(`[-${words.join(' ')}-]`);
    } else {
      parts.push(`{+${words.join(' ')}+}`);
    }
  }
  return parts.join(' ');
}

export function formatDiff(tokens: DiffToken[], context = 2): string {
  if (!hasChanges(tokens)) return 'No word differences.';
  const safeContext = Number.isFinite(context) ? Math.max(0, Math.floor(context)) : 2;
  const ranges = collectRanges(tokens, safeContext);
  const parts: string[] = [];
  let cursor = 0;
  for (const range of ranges) {
    if (range.start > cursor) parts.push('...');
    parts.push(renderRange(tokens.slice(range.start, range.end + 1)));
    cursor = range.end + 1;
  }
  return parts.join(' ');
}
