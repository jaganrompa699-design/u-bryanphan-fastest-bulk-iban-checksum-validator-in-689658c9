import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

// Bulk IBAN validator: one pass over the input bytes. A 256-entry
// table maps each byte to its mod-97 value (0-9 digits, 10-35
// letters either case, -1 anything else). The remainder is carried
// over the rearranged number (characters 5..end first, then the
// first four) and reduced only when it grows large. A line whose
// pattern breaks, or that runs past 34 characters, is skipped to
// its newline at once: its answer is already decided.

const VAL = new Int8Array(256).fill(-1);
for (let d = 0; d <= 9; d++) VAL[48 + d] = d;
for (let c = 0; c < 26; c++) {
  VAL[65 + c] = 10 + c;
  VAL[97 + c] = 10 + c;
}

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir)[0];
const buf = readFileSync(join(inDir, name));

// one answer line per input line, at most 11 bytes each ("CC INVALID\n")
let lines = 0;
for (let i = buf.indexOf(10); i !== -1; i = buf.indexOf(10, i + 1)) lines++;
if (buf.length && buf[buf.length - 1] !== 10) lines++;
const out = Buffer.allocUnsafe(lines * 11);
let op = 0;

let count = 0; // non-space characters on this line
let cc0 = 88; // 'X'
let cc1 = 88;
let leadBad = false; // first two characters not both A-Z
let bad = false; // pattern broken or overlong
let rem = 0; // running remainder over characters from the 5th on
const head = [0, 0, 0, 0]; // values of the first four characters

function finishLine() {
  let valid = false;
  if (!bad && count >= 15 && count <= 34) {
    let r = rem % 97;
    for (let i = 0; i < 4; i++) {
      const v = head[i];
      r = v >= 10 ? r * 100 + v : r * 10 + v;
    }
    valid = r % 97 === 1;
  }
  out[op++] = leadBad || count < 2 ? 88 : cc0;
  out[op++] = leadBad || count < 2 ? 88 : cc1;
  out[op++] = 32;
  if (valid) {
    out[op++] = 86; // V
    out[op++] = 65; // A
    out[op++] = 76; // L
    out[op++] = 73; // I
    out[op++] = 68; // D
    out[op++] = 10;
  } else {
    out[op++] = 73; // I
    out[op++] = 78; // N
    out[op++] = 86; // V
    out[op++] = 65; // A
    out[op++] = 76; // L
    out[op++] = 73; // I
    out[op++] = 68; // D
    out[op++] = 10;
  }
  count = 0;
  leadBad = false;
  bad = false;
  rem = 0;
}

for (let i = 0; i < buf.length; i++) {
  const b = buf[i];
  if (b === 10) {
    finishLine();
    continue;
  }
  if (b === 32) continue;
  const v = VAL[b];
  const pos = count++;
  if (v < 0) {
    // punctuation or a letter outside A-Z: never matches the pattern
    if (pos < 2) leadBad = true;
    bad = true;
  } else if (pos < 2) {
    if (v >= 10) {
      if (pos === 0) cc0 = b & 223;
      else cc1 = b & 223;
    } else {
      leadBad = true;
      bad = true;
    }
  } else if (pos < 4) {
    if (v >= 10) bad = true;
  } else if (pos >= 34) {
    bad = true;
  }
  if (bad) {
    // answer decided; jump to this line's newline
    const nl = buf.indexOf(10, i);
    if (nl === -1) break;
    i = nl - 1;
    continue;
  }
  if (pos < 4) {
    head[pos] = v;
  } else {
    rem = v >= 10 ? rem * 100 + v : rem * 10 + v;
    if (rem >= 1e13) rem %= 97;
  }
}
if (buf.length && buf[buf.length - 1] !== 10) finishLine();

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, name.replace(/\.[^.]*$/, ".out")), out.subarray(0, op));
