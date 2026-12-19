# Review step (every update that changes a screen)

Order, every time:

1. **Rules tests** (Claude, in the cloud): `tests/run.js`, `contract.js`, `never.js`, `pending.js`, `tour.js`, `worker.js`, the phrase evals. All must pass.
2. **Screen tests** (you): in Xcode pick an **iPhone simulator** as the destination (not your phone), press **⌘U**. Takes a few minutes. Pictures land in the `_shots` folder; failures show as red diamonds in Xcode.
3. **Design review** (Claude): a designer agent looks at every picture in `_shots` against `STYLE.md` and the checklist below.
4. **Fresh-eyes review** (Claude): a second agent, who has not seen the change, looks at the same pictures and lists anything odd.
5. Only then: ⌘R on your phone.

## Checklist for the reviewers

- **Space:** any gap bigger than STYLE.md allows? Padding stacked twice? Empty space above the red button?
- **Cut off:** any words, button or card cut at an edge, or the page zoomed out?
- **Size:** anything she presses under 44 pt? Main words under 20 pt?
- **One way:** two buttons that do the same thing (e.g. two keyboards)?
- **Whose turn:** can she tell whether DouDou is listening, talking or waiting?
- **Language:** screen text simplified Chinese, no Cantonese-only characters outside her own 「」 words; English only for words she knows.
- **Spoken vs shown:** helper text that is shown but should not be read aloud is not spoken.
- **Day and night:** does it still read on the purple night background?
- **Guide:** the green pointer touches the right button, the card fits, no step stuck.

## What the screen tests check by themselves

- Nothing she can press is smaller than 44 × 44.
- Nothing is wider than the screen.
- There is at most one keyboard button, and it is there on home and after an answer.
- Opening the typing bar keeps DouDou's answer on screen, and the bar has a way back to talking.
- The calculator has ±, the point, 0 and =.
- The guide starts, every step can move on, and 跳过 ends it.

Add a check here (and in `MieDouDucUITests/ScreenTests.swift`) whenever a bug gets past this list.
