// rusdy-word-01 — One Word, One Username, One Reward.
//
// Writes our own make.fun username, `aril`, as the single-word entry to
// <output-dir>/entry.txt. Exactly 4 bytes, no trailing newline, no spaces,
// no explanation — the judge brief's criterion 1 requires the entrant's own
// handle as one word, and this is it.
//
// Output directory: $MAKEFUN_OUTPUT_DIR when set, otherwise /output
// (the kit's run contract: "Your program writes one text to /output/entry.txt").
//
// Node 22 TypeScript, stdlib only, no network, fully deterministic.

import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// The gate: /output/entry.txt must be UTF-8 text of 1–30 characters, not
// only whitespace. Our payload is 4 bytes, far inside it — assert the gate
// shape anyway so a future edit that breaks it fails here, not in grading.
const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 30;

const USERNAME = "aril";

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.trim() !== "") {
    // Resolve relative values against this file's own directory (the repo
    // root), never against the caller's working directory. import.meta.dirname
    // is the ESM spelling; Node 22 (the grader's runtime) provides it.
    return resolve(import.meta.dirname, fromEnv);
  }
  return "/output";
}

function main(): void {
  const outDir = resolveOutputDir();
  mkdirSync(outDir, { recursive: true });

  const entryPath = join(outDir, "entry.txt");
  const payload = Buffer.from(USERNAME, "utf8");

  writeFileSync(entryPath, payload);

  // Self-check 1: read it back and demand byte-exactness. A wrong byte
  // fails the gate, so fail loudly here instead of silently shipping it.
  const written = readFileSync(entryPath);
  if (!written.equals(payload)) {
    throw new Error(
      `entry.txt mismatch: wrote ${payload.length} bytes, read back ${written.length} bytes`,
    );
  }
  if (written.length !== USERNAME.length) {
    throw new Error(
      `entry.txt length ${written.length} != expected ${USERNAME.length}`,
    );
  }
  if (written.toString("utf8") !== USERNAME) {
    throw new Error("entry.txt content is not the username");
  }

  // Self-check 2 (independent pass): verify through the filesystem metadata
  // and the gate's own shape, not just the buffer we just compared.
  const sizeOnDisk = statSync(entryPath).size;
  if (sizeOnDisk !== payload.length) {
    throw new Error(
      `entry.txt size on disk ${sizeOnDisk} != expected ${payload.length}`,
    );
  }
  const text = written.toString("utf8");
  const charCount = [...text].length;
  if (charCount < GATE_MIN_CHARS || charCount > GATE_MAX_CHARS) {
    throw new Error(`entry.txt has ${charCount} chars, outside the 1-30 gate`);
  }
  if (text.trim() === "") {
    throw new Error("entry.txt is only whitespace");
  }
  if (/\s/.test(text)) {
    throw new Error("entry.txt must be a single word with no whitespace");
  }
  if (written[written.length - 1] === 0x0a) {
    throw new Error("entry.txt must not end with a newline");
  }

  console.log(`wrote ${entryPath} (${written.length} bytes): ${USERNAME}`);
}

main();
