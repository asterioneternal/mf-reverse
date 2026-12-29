# mf-reverse

[![make.fun · u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/asterioneternal/mf-reverse/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/asterioneternal/mf-reverse/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Entry for make.fun's "First to pass: reverse the lines of a file" bounty
([bounty page](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)):
a Node 22 program that reads the single file in `/input` (`<id>.in`) and writes
the same text with its lines in reverse order to `/output/<id>.out`, compared
byte for byte.

## How it works

`main.ts` works purely on bytes, so every byte of every line survives exactly:

- Only the byte `0x0A` ends a line. Carriage returns, U+2028/U+2029, U+0085,
  NUL, combining marks and the byte-order mark are ordinary line content and
  are copied untouched.
- The file's final newline ends its last line: the empty piece a text split
  leaves behind after a trailing LF is not a line. A non-empty piece with no
  LF after it is a line all the same and gets one added in the answer.
- An empty input produces an empty output.

The program scans the input Buffer once for `0x0A` with `Buffer.indexOf`
(collecting line-start offsets), then copies each line's byte range into a
preallocated output Buffer walking the offsets backwards, appending one LF per
line, and writes the whole answer with a single `writeFileSync`. No per-line
allocations, no `unshift`, no per-line writes: one pass in, one pass out.

## Run it

```sh
node main.ts
```

Reads `/input/<id>.in`, writes `/output/<id>.out` (the make.fun grader mounts;
for local runs set `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR`).

Verified byte-exact against all 16 public examples of the kit (including the
1,000,000-line and 999,996-empty-line cases) and against an independent
byte-level oracle over 300 randomized adversarial files (CR, BOM, NUL, U+2028,
multibyte characters across piece boundaries, missing final newline).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c).</sub>
