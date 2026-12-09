// Friday 5 PM Hotfix: the sharpest one-line commit message — make.fun entry.
// Writes one original one-line git commit message to /output/entry.txt.
// Gate (from the bounty rules): UTF-8 text, 1-100 characters, a single
// line, not only whitespace. The judge then compares entries pairwise.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line: a real commit subject, not a slogan. "fix:" says it is fixed,
// "Friday 5pm deploy" names the hour and the cause, "broke checkout"
// names exactly what broke, and "restored" closes it — the tired
// engineer glancing at the log knows the what and the fixed in 47 chars.
// The wit is the hour itself: a deploy landing at 5pm on a Friday.
const LINE = "fix: Friday 5pm deploy broke checkout; restored";

// Checks the line against the bounty gate. Counts Unicode code points
// (what the gate counts as characters), and also reports byte length,
// which breaks exact ties on the leaderboard.
function checkLine(line: string): { chars: number; bytes: number } {
  const chars = [...line].length;
  const bytes = Buffer.byteLength(line, "utf8");
  if (chars < 1 || chars > 100) {
    throw new Error(`gate: line is ${chars} characters, must be 1-100`);
  }
  if (line.trim().length === 0) {
    throw new Error("gate: line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("gate: line must be a single line");
  }
  // No trailing newline: the gate counts the file content as-is, so the
  // file must be exactly the line, nothing more.
  if (line.endsWith("\n") || line.endsWith(" ")) {
    throw new Error("gate: line must not end with a newline or a space");
  }
  // No doubled spaces: a sharp commit subject has no slack in it.
  if (line.includes("  ")) {
    throw new Error("gate: line contains a doubled space");
  }
  return { chars, bytes };
}

// Sharpness guard: the judge's first criteria are that the line is
// clearly a Friday 5pm hotfix, names what broke, and says it is fixed —
// and that it shows restraint (no filler, no ticket noise, no
// exclamation doing the work of precision). Fail loudly if any of
// those ever drifts, rather than shipping a blunted line.
function checkSharp(line: string): void {
  const lower = line.toLowerCase();
  if (!lower.includes("friday") || !lower.includes("5pm")) {
    throw new Error("sharpness: line must name the Friday 5pm hour");
  }
  if (!lower.includes("broke")) {
    throw new Error("sharpness: line must name what broke");
  }
  if (!lower.startsWith("fix:") && !lower.includes("restored")) {
    throw new Error("sharpness: line must say it is fixed");
  }
  if (line.includes("!")) {
    throw new Error("sharpness: no exclamation marks");
  }
  const noise = ["#", "ticket", "jira", "please", "sorry", "oops", "hotfix:"];
  for (const word of noise) {
    if (lower.includes(word)) {
      throw new Error(`sharpness: line carries ticket noise or filler: ${word}`);
    }
  }
}

checkSharp(LINE);
const stats = checkLine(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Re-read what landed on disk and verify it is byte-for-byte the line,
// first as text and then as raw bytes, so an encoding slip cannot hide.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error("written entry.txt differs from the line");
}
const writtenBytes = readFileSync(outPath);
if (!writtenBytes.equals(Buffer.from(LINE, "utf8"))) {
  throw new Error("written entry.txt differs from the line at byte level");
}
checkLine(written);
console.log(
  `wrote entry.txt: ${stats.chars} characters, ${stats.bytes} bytes`,
);
