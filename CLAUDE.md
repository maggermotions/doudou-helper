# 咩都得 (DouDou): rules for every session

A voice-first iPhone helper for Maggie's mom, an older Cantonese speaker. Code is SwiftUI in `MieDouDuc/`.

## The style contract (any UI change)

1. **Read first:** the DouDou design system (https://claude.ai/artifact/BZTvoCGEk5ixSLC4dJXkmT) and `STYLE.md`, its copy in this repo. The design system wins when they differ. If you can't open it, use `STYLE.md` and say so.
2. **Use only its tokens and shared components:** colours, sizes, text steps and spacing from `Screens/Parts/Theme.swift` (`D.*`), buttons and chips from `Screens/Parts/Buttons.swift` and `Components.swift`. No new numbers, colours or one-off buttons. If the guide doesn't cover something, ask Maggie.
3. **Mockup first** for a visual change, and get her yes before coding.
4. **Check before the PR:** run `node tests/tokens.js` (it catches values that differ from `design/tokens.json`, new bare numbers and new shadows), then compare the screens with `STYLE.md` by eye. The test doesn't catch everything.
5. **Changing the guide:** update the design system, `STYLE.md`, `design/tokens.json` and `Theme.swift` together.

## Working with Maggie

- **Never merge until she says "merge it"** (or asks you to merge in other words) for that PR.
- Push every commit with `[skip ci]` and say in the PR that GitHub checks were skipped, until she says otherwise.
- Say what is untested. Swift can't be compiled in the cloud; a Mac build is needed.
- She can't read Chinese. When you quote screen text to her, give the English meaning and Cantonese pronunciation.
- Use Sonnet on medium effort for build work.
- Short, plain messages.

## App language

Screen text is simplified Chinese; English is only the EN toggle. Words she knows stay English (Back, min, Google, °F).
