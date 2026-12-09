// A Dog's One-Line Yelp Review — entry program.
// Writes one dog-written Yelp review to /output/entry.txt.
// Gate: UTF-8, 1-200 chars, a single line, no trailing newline.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// The winning review, picked by blind-test round-robin over 5 candidates
// (see CANDIDATES.md and blind-test-results.json): dropped cheese won with
// mean 0.650 (vacuum 0.600, vet 0.450, bath 0.450, mailman 0.350).
// One line, stars included.
const ENTRY =
  "Five stars for dropped cheese: it fell from the sky, smelled like heaven, lasted two seconds, and I have stared at that exact floor spot ever since.";

const OUT_PATH = "/output/entry.txt";
const MAX_LEN = 200;

function gate(text: string): string[] {
  const problems: string[] = [];
  if (text.length < 1 || text.length > MAX_LEN) {
    problems.push(`length ${text.length} outside 1-${MAX_LEN}`);
  }
  if (text.trim().length === 0) problems.push("only whitespace");
  if (text.includes("\n") || text.includes("\r")) {
    problems.push("more than one line");
  }
  if (text.endsWith("\n")) problems.push("trailing newline");
  return problems;
}

const problems = gate(ENTRY);
if (problems.length > 0) {
  console.error("Gate failed: " + problems.join("; "));
  process.exit(1);
}

mkdirSync(dirname(OUT_PATH), { recursive: true });
writeFileSync(OUT_PATH, ENTRY, "utf8");
const bytes = Buffer.byteLength(ENTRY, "utf8");
console.log(`Wrote ${OUT_PATH}: ${ENTRY.length} chars, ${bytes} bytes, 1 line, no trailing newline.`);
