// Reverse the lines of a file (make.fun program/v1, node22).
// Reads the single file in /input (<id>.in), writes /output/<id>.out.
//
// Byte-level design (exact compare: every byte must survive):
// - Only the byte 0x0A ends a line; CR, U+2028, U+0085, NUL, BOM are ordinary
//   line content and are copied untouched.
// - The file's final newline ends its last line: the empty piece a split leaves
//   behind after a trailing LF is not a line. A non-empty piece with no LF
//   after it is a line and gets one added in the answer.
// - Empty input produces empty output.
//
// Algorithm: scan the Buffer once for 0x0A (Buffer.indexOf, native) collecting
// line-start offsets, then copy each line's byte range into a preallocated
// output Buffer walking the offsets backwards, appending one 0x0A per line.
// One writeFileSync at the end: the answer is fully written before exit.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const [name] = readdirSync(inputDir);
const id = name.replace(/\.in$/, '');

const b = readFileSync(`${inputDir}/${name}`);
const n = b.length;

if (n === 0) {
  writeFileSync(`${outputDir}/${id}.out`, Buffer.alloc(0));
} else {
  // starts[k] is the byte offset where line k begins; one extra entry marks
  // the position just past the final LF (equal to n when the file ends in LF).
  const starts = [0];
  let i = 0;
  let lf;
  while ((lf = b.indexOf(0x0a, i)) !== -1) {
    starts.push(lf + 1);
    i = lf + 1;
  }

  // Drop the trailing empty piece: a final LF ends the last line, no empty
  // line follows it.
  let end = starts.length;
  if (starts[end - 1] === n) end -= 1;
  const trailing = starts.length > end; // file ended with a newline

  // Output: every line again, reversed, each followed by one LF. The answer is
  // as long as the input, or one byte longer when the input had no final LF.
  const outLen = n + (trailing ? 0 : 1);
  const out = Buffer.allocUnsafe(outLen);
  let pos = 0;
  for (let k = end - 1; k >= 0; k--) {
    const s = starts[k];
    // A line's bytes stop before the LF that ends it: starts[k+1] is one past
    // that LF, so the content ends at starts[k+1] - 1. The last line, when the
    // file has no final LF, runs to the end of the file.
    const e = k + 1 < starts.length ? starts[k + 1] - 1 : n;
    b.copy(out, pos, s, e);
    pos += e - s;
    out[pos] = 0x0a;
    pos += 1;
  }
  writeFileSync(`${outputDir}/${id}.out`, out);
}
