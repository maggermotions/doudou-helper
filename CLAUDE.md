# 咩都得 (DouDou): rules for every session

A voice-first iPhone helper for Maggie's mom, an older Cantonese speaker. Code is SwiftUI in `MieDouDuc/`.

## The style contract (any UI change)

1. **Read first:** the DouDou design system (https://claude.ai/artifact/BZTvoCGEk5ixSLC4dJXkmT) and `STYLE.md`, its copy in this repo. The design system wins when they differ. If you can't open it, use `STYLE.md` and say so.
2. **Use only its tokens and shared components:** colours, sizes, text steps and spacing from `Screens/Parts/Theme.swift` (`D.*`), buttons and chips from `Screens/Parts/Buttons.swift` and `Components.swift`. No new numbers, colours or one-off buttons. If the guide doesn't cover something, ask Maggie.
3. **Mockup first** for a visual change, and get her yes before coding.
4. **Check before the PR:** run `node tests/tokens.js` (it catches values that differ from `design/tokens.json`, new bare numbers and new shadows), then compare the screens with `STYLE.md` by eye. The test doesn't catch everything.
5. **Changing the guide:** update the design system, `STYLE.md`, `design/tokens.json` and `Theme.swift` together.
6. **Either/or buttons go in rows** where it makes sense: two side by side in equal widths, a third on the second row. Stack two only when the words don't fit.

## Working with Maggie

- **Never merge until she says "merge it"** (or asks you to merge in other words) for that PR.
- **Checks run before each commit, not on GitHub** (she is out of CI minutes). Once per clone, run `sh scripts/setup-hooks.sh`; the pre-commit hook then runs the secret check, the rules tests and the style check. It needs Node; if it says none ran, say so. Don't use `--no-verify`.
- The Mac build is too slow for a hook: run `sh scripts/xcode-check.sh` on her Mac before asking to merge a Swift change.
- Keep `[skip ci]` on every commit so GitHub runs nothing, and say so in the PR.
- Say what is untested. Swift can't be compiled in the cloud; a Mac build is needed.
- She can't read Chinese. When you quote screen text to her, give the English meaning and Cantonese pronunciation.
- Use Sonnet on medium effort for build work.
- Short, plain messages.

- **Never tell her to ask family, or anyone, for help** (on screen, spoken, or in a spec or mockup). It treats her as unable to cope. Say what to do herself.

## App language

Screen text is simplified Chinese; English is only the EN toggle. Words she knows stay English (Back, min, Google, °F).
