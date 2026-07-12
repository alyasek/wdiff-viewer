# wdiff-viewer

Compare two short text files at word granularity and print an inline diff with two words of context by default. Useful for reviewing prose edits or small log excerpts where character-level output is too noisy.

```sh
node --experimental-strip-types src/cli.ts a.txt b.txt --context 2
```

Removed words appear as `[-word-]`; added words appear as `{+word+}`. Exit code is 0 when the texts match, 1 when they differ, and 2 for invalid arguments or unreadable files.

Run the tests with:

```sh
node --test --experimental-strip-types tests/diff.test.ts
```
