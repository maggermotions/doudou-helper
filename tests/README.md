# Tests (plain Node, no packages)

- `TZ=America/New_York node tests/run.js` : scenario tests for the rules (uses `never.js`, the must-never-get-wrong phrases).
- `TZ=America/New_York node tests/followups.js` : several sentences in a row, where a short follow-up reuses the topic.
- `node evals/run.js phrases.js` (and `phrases2.js` ... `phrases10.js`; `phrases10.js` also holds known gaps, marked KNOWN GAP) : how often he does the right kind of thing.
- `TZ=America/New_York node tests/contract.js` : the reply fields the Swift app reads (say, show, en, buttons, pending, action, pose) have the types Swift expects.
- `node tests/pending.js` : every `kind: '...'` in the rules is listed in `enum PendingKind` (Brain.swift), so a new question kind cannot be forgotten.
- `node tests/worker.js` : the Cloudflare Worker (`server/worker.js`) with a fake network: the optional `APP_TOKEN` check, 401s, 429 rate limits, and that old behaviour is unchanged.
- `node tests/tokens.js` : Theme.swift matches the style guide (`design/tokens.json`), no screen types its own shadow, and no new bare style numbers. `--update` refreshes `design/allowed-numbers.json` after numbers are removed.
