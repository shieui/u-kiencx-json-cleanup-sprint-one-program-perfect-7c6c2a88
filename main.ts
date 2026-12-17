// JSON Cleanup Sprint: One Program, Perfect Output.
// Writes one short text to /output/entry.txt: the source code of a
// Node.js 22 program that reads a JSON array of objects from stdin,
// keeps the first record for each id, sorts the survivors by ascending
// numeric id, and writes the resulting JSON array to stdout with every
// field preserved. The judge weighs that program text alone.
// Pure Node.js standard library only: no network, no external binaries,
// no child processes. Deterministic: the same text every run.
//
// Before writing, the program text is checked against the competition's
// gate (UTF-8 text, 1 to 1000 characters) and the brief (it must read
// stdin, keep the first record per id in one pass, sort numerically,
// and write only the resulting JSON array to stdout). A text that fails
// any check is refused, so an invalid entry can never be produced by
// accident.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";

const program = `// JSON cleanup: the first record for each id wins, and the
// survivors are sorted by ascending numeric id, fields intact.
// One Map pass indexes the records, then one sort orders them.
// The comparator compares instead of subtracting, so negative and
// large safe-integer ids order numerically; [] stays [].
import { readFileSync } from "node:fs";

const records = JSON.parse(readFileSync(0, "utf8"));
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) firstById.set(record.id, record);
}
const sorted = [...firstById.values()].sort(
  (a, b) => (a.id > b.id) - (a.id < b.id),
);
process.stdout.write(JSON.stringify(sorted));
`;

const MAX_LENGTH = 1000;
const OUTPUT_PATH = "/output/entry.txt";

function fail(reason: string): never {
  console.error(`error: entry text rejected: ${reason}`);
  process.exit(1);
}

function validate(text: string): void {
  if (text.trim().length === 0) fail("program text is empty");
  if (text.length > MAX_LENGTH) {
    fail(`program is ${text.length} characters, over the ${MAX_LENGTH} limit`);
  }
  if (!text.includes("readFileSync(0,")) fail("program must read stdin");
  if (!text.includes("new Map()")) fail("program must index records by id");
  if (!text.includes("if (!firstById.has(record.id))")) {
    fail("the first record for each id must win over later duplicates");
  }
  if (!text.includes("(a.id > b.id) - (a.id < b.id)")) {
    fail("ids must sort numerically, not as strings or by subtraction");
  }
  if (!text.includes("process.stdout.write(JSON.stringify(")) {
    fail("program must write exactly the resulting JSON array to stdout");
  }
  if (/console\.log|require\(/.test(text)) {
    fail("program must use only the standard library, with no extra logging");
  }
}

function writeEntry(text: string): void {
  mkdirSync("/output", { recursive: true });
  writeFileSync(OUTPUT_PATH, text, "utf8");
  // The grader reads the file as another user: make it world-readable.
  // Only the file this program created is chmodded, never /output itself.
  chmodSync(OUTPUT_PATH, 0o644);
}

validate(program);
writeEntry(program);
