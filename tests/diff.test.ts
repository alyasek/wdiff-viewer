import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDiff, formatDiff, hasChanges, tokenize } from '../src/diff.ts';

test('tokenize extracts words and numbers', () => {
  assert.deepEqual(tokenize('Log 42, archive!'), ['Log', '42', 'archive']);
});

test('identical text reports no changes', () => {
  const diff = buildDiff('alpha beta', 'alpha beta');
  assert.equal(hasChanges(diff), false);
  assert.equal(formatDiff(diff), 'No word differences.');
});

test('inserted words are marked', () => {
  const diff = buildDiff('alpha beta', 'alpha gamma beta');
  assert.deepEqual(diff.map((token) => `${token.op}:${token.text}`), [
    'equal:alpha',
    'insert:gamma',
    'equal:beta'
  ]);
});

test('deleted words are marked', () => {
  const diff = buildDiff('alpha gamma beta', 'alpha beta');
  assert.deepEqual(diff.map((token) => `${token.op}:${token.text}`), [
    'equal:alpha',
    'delete:gamma',
    'equal:beta'
  ]);
});

test('context keeps nearby equal words', () => {
  const diff = buildDiff('one two three four five', 'one two three changed five');
  assert.equal(formatDiff(diff, 1), '... three [-four-] {+changed+} five');
});

test('zero context only renders changes and gaps', () => {
  const diff = buildDiff('one two three', 'one two four');
  assert.equal(formatDiff(diff, 0), '... [-three-] {+four+}');
});
