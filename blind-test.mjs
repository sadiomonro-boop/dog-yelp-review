// Blind test for dog-yelp candidates.
// Round-robin pairwise, both orders, exact judge brief from RULES.txt.
// Proxy judge: Pollinations text API, model openai (free, no key).
// Score per call: winner 0.5 + margin/10, loser the rest.
// Game score = mean of the two ordered calls. Run: node blind-test.mjs
import { writeFileSync } from "node:fs";

const CANDIDATES = {
  A: "One star for the vacuum: it roars, eats my crumbs, chases me off my own rug, and never apologizes — but it found the cheese I buried, so I let it live.",
  B: "Five stars for the vet: she poked my butt, found a treat behind my ear, and I still left wagging — best belly rubs in town, would get weighed again.",
  C: "Five stars for the mailman: he comes every day, never stays, smells like adventure, and rings the doorbell — the best sound in my whole life.",
  D: "One star for bath time: lured in with peanut butter, then they washed away my finest mud smell — I smell like flowers now, and I am furious.",
  E: "Five stars for dropped cheese: it fell from the sky, smelled like heaven, lasted two seconds, and I have stared at that exact floor spot ever since.",
};

const BRIEF = `You are a comedy judge who reads dog-written Yelp reviews for a living and can tell a dog's logic from a human wearing a collar.

Each entry is a single short, funny Yelp review written in the voice of a dog about an everyday place, person or object. You will be shown two reviews, Entry A and Entry B. Pick the review that is funnier, with dog logic weighed before the punchline.

Weigh them on these, most important first:
1. The review is a Yelp review written by a dog about an everyday place, person or object (the vet, the vacuum, the mailman, bath time, dropped cheese); a review off that subject loses to any review that is on the subject.
2. The review thinks like a dog: smells, snacks, squirrels, doorbells and belly rubs drive the verdict, and a human's priorities are nowhere in it.
3. The last line lands as a punchline, re-reading the rest of the review in a funnier light.
4. It stays one line: the joke is set up and delivered without wasted clauses.
5. The everyday subject and the star rating work together, so the number of stars is itself part of the joke.

A cute voice on its own is easy to find. Length for its own sake does not count.

Two reviews are almost never equally funny, since one usually lands its punchline while the other explains the joke. Go through the criteria in order, find the first one where they differ, and let that decide unless a later one differs by much more.

Compare the two against those criteria, pick the one that meets them better with no tie, and answer with a short reason, a verdict naming A or B, and a margin from 1 (by a hair) to 5 (overwhelmingly better).`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function judgeOnce(first, second) {
  const prompt =
    BRIEF +
    `\n\nEntry A: ${first}\n\nEntry B: ${second}\n\nAnswer in exactly this format:\nReason: <one short sentence>\nVerdict: A\nMargin: 3`;
  // Pollinations free tier: GET only, ~1 reply per 45s per IP; POST is paid.
  // Retry when the reply carries a budget/limit notice instead of a verdict.
  const url =
    "https://text.pollinations.ai/" +
    encodeURIComponent(prompt) +
    "?model=openai";
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(90000) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const text = await res.text();
      const v = text.match(/Verdict:\s*([AB])/i);
      const m = text.match(/Margin:\s*([1-5])/);
      if (!v || !m) throw new Error("no verdict in reply: " + text.slice(0, 200));
      return { verdict: v[1].toUpperCase(), margin: Number(m[1]), raw: text };
    } catch (e) {
      if (attempt === 6) throw e;
      console.log(`  retry ${attempt} (${String(e.message).slice(0, 80)}) — waiting 65s`);
      await sleep(65000);
    }
  }
}

const keys = Object.keys(CANDIDATES);
const totals = Object.fromEntries(keys.map((k) => [k, 0]));
const games = Object.fromEntries(keys.map((k) => [k, 0]));
const calls = [];

for (let i = 0; i < keys.length; i++) {
  for (let j = i + 1; j < keys.length; j++) {
    const x = keys[i];
    const y = keys[j];
    let scoreX = 0;
    for (const [first, second] of [
      [x, y],
      [y, x],
    ]) {
      const r = await judgeOnce(CANDIDATES[first], CANDIDATES[second]);
      const winner = r.verdict === "A" ? first : second;
      const loser = winner === first ? second : first;
      const wScore = 0.5 + r.margin / 10;
      if (winner === x) scoreX += wScore;
      else scoreX += 1 - wScore;
      calls.push({ pair: `${x} vs ${y}`, order: `${first} first`, winner, margin: r.margin });
      console.log(`${x} vs ${y} (${first} first): ${winner} wins, margin ${r.margin}`);
      await sleep(65000); // Pollinations free tier: 1 reply / 45s per IP; 65s keeps first-try success
    }
    const gameX = scoreX / 2;
    totals[x] += gameX;
    totals[y] += 1 - gameX;
    games[x]++;
    games[y]++;
  }
}

const means = Object.fromEntries(keys.map((k) => [k, totals[k] / games[k]]));
const ranking = [...keys].sort((a, b) => means[b] - means[a]);
console.log("\nMean scores:", means);
console.log("Ranking:", ranking.map((k) => `${k} ${means[k].toFixed(3)}`).join(", "));

writeFileSync(
  "blind-test-results.json",
  JSON.stringify({ candidates: CANDIDATES, means, ranking, calls }, null, 2) + "\n"
);
console.log("Wrote blind-test-results.json");
