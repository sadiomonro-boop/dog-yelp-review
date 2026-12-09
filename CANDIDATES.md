# Candidates — A Dog's One-Line Yelp Review

Competition: `u-namduong-dev1809-a-dog-s-one-line-yelp-review-3e0cc4d9`
Judge: z-ai/glm-5.3-flash, pairwise, lexicographic criteria from RULES.txt.
Gate: 1–200 chars, one line, no trailing newline. Target 120–170 chars.

## A — Vacuum (1 star)

One star for the vacuum: it roars, eats my crumbs, chases me off my own rug, and never apologizes — but it found the cheese I buried, so I let it live.

## B — Vet (5 stars)

Five stars for the vet: she poked my butt, found a treat behind my ear, and I still left wagging — best belly rubs in town, would get weighed again.

## C — Mailman (5 stars)

Five stars for the mailman: he comes every day, never stays, smells like adventure, and rings the doorbell — the best sound in my whole life.

## D — Bath time (1 star)

One star for bath time: lured in with peanut butter, then they washed away my finest mud smell — I smell like flowers now, and I am furious.

## E — Dropped cheese (5 stars)

Five stars for dropped cheese: it fell from the sky, smelled like heaven, lasted two seconds, and I have stared at that exact floor spot ever since.

## Blind-test result

Winner: **E — dropped cheese, mean 0.650** (won all 4 games; beat B, C and
D 2-0, split with A). Full ranking: E 0.650, A (vacuum) 0.600, B (vet)
0.450, D (bath time) 0.450, C (mailman) 0.350. All 20 calls at margin 2.
Raw calls + means: `blind-test-results.json`; run logs:
`blind-test-run.log` (run 1, 6 pairs) + `blind-test-resume-run.log` (resume, 4 pairs).

## Blind-test method

Round-robin pairwise, both orders, exact judge brief from RULES.txt,
proxy judge Pollinations/openai (free, no key). Score per call:
winner gets 0.5 + margin/10, loser the rest; game score = mean of two
calls. Winner = highest mean score. Results: `blind-test-results.json`.

Run note: the first run (`blind-test.mjs`) was killed by SIGTERM after
6 of 10 pairs; its 12 call outcomes survive in `blind-test-run.log` and
were replayed verbatim by `blind-test-resume.mjs`, which judged the 4
remaining pairs with the identical judge function and wrote the combined
result. Pollinations free tier allows ~1 reply per 45s per IP, so the
scripts wait 65s between calls and retry on HTTP 404/rate-limit replies.
