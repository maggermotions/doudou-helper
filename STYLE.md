# 咩都得 / MieDouDuc style guide

## The idea

Surface the smartphone's common, useful features to an elderly lady who isn't tech- or English-savvy: intuitive, inviting, carried by a cast of cute characters (都都, 咕咕). **Don't reinvent the wheel.** Where iPhone already has a pattern she may have seen (Clock's day letters, Sunday-first weeks, the Weather app, Reminders), follow it; change it only when it's genuinely hard for her.

Big text, big targets, no wasted space. When in doubt, check this file before adding padding.

The numbers live in code as `D.Space`, `D.Tap`, `D.Radius` and `D.Icon` in `Screens/Parts/Theme.swift`. Use those names, never a bare number (CI lint flags them). The design system artifact carries the same table.

## v9 system (`DouDouTheme` + `Parts/Components.swift`), being adopted screen by screen

v9 is the single source of truth for new and migrated screens. Tokens: `Parts/DouDouTheme.swift`. Components: `Parts/Components.swift` (NavTopBar, BubbleText inside `SpeechBubble(tail:)`, GlanceableTile, GroupSection, ListCard, IconDisc, ListRow, TabbedCard, StatusPill, DouDouButton, DouDouChip, UndoAlertBar, TalkBar). `D.Radius.box`, `D.Radius.tile`, `D.Tap.min`, `D.Tap.talk`, `D.quietInk`, `TileColors` and the `Color.ink/jade/ring/...` names now read their values from `DouDouTheme`, so there is one set of numbers; the other `D.` names (spacing, 56/64/72 targets, icon sizes) have no v9 equivalent yet and stay. `TextSizes.points` is size x the step scale (no table). The settings steps are labelled Standard / Large / XL.

Where this app differs from the raw v9 contract (decided by Maggie, 2026-12-20):
- Text steps are Standard 1.0 / Large 1.18 / XL 1.35 (v9 said 1.1 / 1.25), so Mom does not step down. Final scale = step x iOS text size, clamped 0.9 to 1.55 (`DouDouScaleResolver`).
- Smallest text is 15 pt (`DouDouTheme.smallText`), not 13.
- Talk button 88 pt, tap target 48 pt, row 56 pt (v9: 64 / 44 / 48). Choice chips 42 pt tall. Standard gap 10 pt.
- Corners 8 pt, tiles 22, as in v9. The talk bar stays a capsule.
- Red: wordmark, talk button, 打给女儿 call button, and alerts (missed pill, undo bar, soft red fill + red line).
- White list cards (feature list, trips, web, `.card()`) use the v9 soft shadow, no outline. Read-only warm paper cards and bubbles keep the gold line; buttons and chips keep their jade outline.
- Alarm wheels use fixed 26 pt (hour, minute) and 22 pt (AM/PM) text: scaled text is taller than the wheel's rows and the picker shrinks it, which blurs it. Time pickers use a US locale so they show AM/PM.
- Tracked gap: night mode. v9 has no night colours; the existing `evening` environment still colours bubbles and chips until a night palette is agreed.

## Spacing (`D.Space`), a 4 pt grid

| Name | Points | Use it for |
|---|---|---|
| `line` | 2 | Between lines of text in one label (a Chinese line and the line under it). |
| `inline` | 4 | Inside one thing: icon to word, chip contents. Never between two blocks. |
| `gap` | 10 | Between siblings: cards, buttons, chips, rows. |
| `inset` | 12 | Padding inside a card or bubble; between groups. |
| `edge` | 16 | Screen side margin, set once on the main screen. Side padding of bubbles, pills and fields. |
| `section` | 24 | Full-page screens only (setup, camera, opening). Never on the answer page. |

Rules:
- **Pad once.** A container and its child never both pad the same side. A negative padding means something above pads twice.
- **Bubbles hug their words.** No minimum heights: a one-line answer is a one-line bubble.
- **One gap above the red button.** The last row of content sits `edge` (16) above the talk row; on home the tiles do too.
- **No status text over the red button.** The button's own caption says what to do.
- **Side by side beats stacked.** Only stack when the words don't fit.
- Not spacing, so they stay numbers with a comment: drawing offsets, stroke insets, the sleeping "z"s, mascot art sizes.

## Tap targets and sizes (`D.Tap`, `D.Icon`)

| Name | Points | Use it for |
|---|---|---|
| `Tap.min` | 44 | The smallest anything she can press (Back, 跳过, EN, mute, chips, text fields, links). Never smaller. |
| `Tap.button` | 56 | Every button: answers, save, start, feature tabs, list rows. |
| `Tap.row` | 64 | Rows with a title and an example line. |
| `Tap.emergency` | 72 | 911 / emergency buttons. |
| `Tap.talk` | 88 | The red talk button. Always the biggest thing on screen. |
| `Icon.disc` / `discSmall` | 44 / 32 | Round icon discs: feature list / list columns and tiles. |
| `Icon.small` / `regular` / `large` | 15 / 22 / 28 | Chevrons / keyboard and mic / check circles and weather. |

The keyboard button is a 56 × 56 circle right of the red button; the red button takes the rest of the row.

## Corners (`D.Radius`)

`box` 8 (`DouDouTheme.cornerRadius`) for every box: cards, buttons, fields. `chip` 14 for the older choice chips. `tile` 22 for the three home tiles only. Bubbles keep their own 24 pt shape. The talk button and add buttons are capsules; icon discs are round.

## Colour roles

- **Jade** (`Color.jade`) is the one "do this / chosen" colour: start and save buttons (solid), the chosen chip or tab (solid), links and 改. Add buttons (加闹钟, 看都都的本领) are soft: `Color.celadon` fill, `Color.jadeInk` text, `jadeEdge` outline. Feature list icons are green too.
- **Red** (`Color.ring`) only for the 咩都得 title, the talk button, and delete / cancel. Red also means "wrong", so no other buttons.
- Buttons and tabs share one thin outline, `Color.jadeEdge`. A chosen chip or tab is solid jade with white words; the others are soft (`.chip` fill: parchment by day, lavender after sunset).
- States: pressed buttons dim and shrink slightly (`SoftPress`); a button that can't be used yet fades to `D.disabled` (0.4).
- Ink on white never fainter than `D.quietInk` (7.7 : 1). Text on celadon is `jadeInk` (7.2 : 1); plain jade on celadon is only 5.1 and is not used.

## Text

All sizes go through `.sized(points, weight)`, so her text-size setting grows them. Five steps:

| Step | Size | Weight | Use |
|---|---|---|---|
| title | 34 | heavy | 咩都得 and the big numbers (37°F, 2 项) |
| talk | 28 | heavy | The red button's words, screen titles |
| answer / body | 20 | bold / regular | DouDou's words, button labels, row titles; her own words |
| note | 17 | semibold | Second lines: dates, 跳过, tile details, warnings |
| small | 15 | regular | Example sentences in 「」, English helper lines, small links (13 only in the step chart) |

Every size, including the time wheels and calculator digits, goes through `.sized`, so the text-size setting grows it.

- Anything she has to tap has a 44 pt press area, even when its words are small. A long answer stays 20 and scrolls; it never shrinks.
- Screen text is simplified standard written Chinese. Speech is Cantonese. Her own quoted words in 「」 may stay Cantonese.
- English words she knows stay English: Back, Google, YouTube, bus, min, To-Dos, Settings, Subway.

## Days of the week

On screen, English short forms (she reads them on her phone): Mon, Tue… in lists and summaries; single letters S M T W T F S, Sunday first like her iPhone's Clock and Calendar, in the alarm day picker (38-pt circles in 44-pt tap areas, full names as accessibility labels). Quick choices in Chinese: 一次 · 每天 · 周一至五 · 周末. Spoken: always Chinese (星期一).

## Feature list (都都的本领)

The tab row and the list are one rounded card (12 pt, green outline). The five tabs are its top: the chosen one is white like the list, the others soft green with a line under them. Five tabs, all visible, in one row: 常用 · 查一查 · 去哪里 · 提醒 · 消遣, each a list of rows with an example. Always opens on 常用. Tap a tab, or swipe clearly sideways: the page slides across like turning a page. Each page ends with 「下一组：<next tab> →」; 常用 ends with 「找不到？直接问都都」.

## Data we keep

Only what a feature needs, on her phone only; never sent to the AI helper or the server.
- 常用: for each feature, a count and the last date it was used (feature names only, never her words). Recent uses count more (half weight every 2 weeks). The six shown change at most once a day; before she has used much, the starters are 天气, Bus, 打电话, 闹钟, 带路, 看照片. No pins, no settings.
- 最近帮你做了: her last 10 actions (no medicine, no private sentences).
- Steps: read from Health when she asks; nothing stored.

## Guide pointer

A green triangle (`#1FB854`) with a white 3 pt edge, 34 × 40. Its tip touches the button's edge and bounces 20 pt.

## Design check before any UI change (do this every time, don't wait to be told)

1. **Mock first, in the real container.** Show a mockup of the whole component (all states, e.g. first/middle/last tab), get a yes, then code. Include every part: icons, example lines, dividers.
2. **Think in containers.** One thing = one container: one outline, one corner radius, children clipped to it. No loose shapes sitting on top of other shapes. When unsure, copy the standard pattern (iOS segmented control, Material tabs, iOS grouped list).
3. **Every tappable thing has a pressed state that fits it exactly.** A list row highlights edge to edge across the full row (it is clipped by the container's corners). A button highlights in its own shape. Never a highlight with its own random shape, inset or radius.
4. **Chosen vs not chosen must be obvious without colour alone** and at arm's length: strong contrast between the two fills, and not a tint of the same colour.
5. **Gestures work everywhere on the thing they act on**, including over buttons (swipe over a row, not just the gaps).
6. **States:** normal, pressed, disabled (0.4), chosen, night. Check each one in the mockup.
7. **Tokens only** (`D.Space`, `D.Radius`, `D.Tap`, colours in Theme.swift). No bare numbers.
8. **Check it on screen before saying it's done**: look at the simulator or CI screenshots; say plainly what was not checked.

## v9 components on screens (2026-12-20)
In use: `TabbedCard` (feature list; v9 look plus icons and swipe, the screen animates the page), `GlanceableTile` (home tiles, with hills and clouds), `TalkBar` (our capsule, 88 pt), `ListRow` + `IconDisc` (feature list, Lately), `DouDouButton` (medicine and Setup buttons), `DouDouChip` (EN, alarm and task choices), `StatusPill`, `UndoAlertBar`. Not used yet: `NavTopBar`, `GroupSection`.

## Reusing components and the style contract (2026-12-21)

The style contract is `Parts/DouDouTheme.swift` + `Parts/Theme.swift` (the `D.` tokens) + `Parts/Components.swift` (v9 components). Before writing a new view:

1. **Look for a component first.** Top row: `NavTopBar` (or `GuideTopBar`, which adds the title). Lists: `ListCard` + `ListRow` (+ `IconDisc`). Buttons: `DouDouButton` (`.solid` = do this, `.soft` = add, `.plain` = a way out). Words on warm paper: `SpeechBubble`, or `GuideWords` for read-only text. Only build a new one when none fits, and then build it once, in a shared file, and reuse it.
2. **Tokens, not numbers.** Text uses only the five steps, `D.Text.title/talk/body/note/small` with `.sized` (never a point size of your own: the text-size setting must grow it). The one exception is edit mode (Maggie, 2026-12-21): its forms use the standard iOS text styles (`.body`, `.subheadline`, `.footnote`) and no contract text tokens. Spacing `D.Space`, sizes `D.Tap` / `D.Icon`, corners `D.Radius`, colours from `DouDouTheme` / `Color.` names, text through `.sized(points, weight)`. A number that is drawing, not layout (an arrow's shape, a blur), stays a number with a comment.
3. **Tap areas are at least 44 pt** (`D.Tap.min` is 48), even when the picture is small: give the icon a 44 pt frame and `contentShape`. The UI tests check every button.
4. **Red only for the title, the talk button and the call button** (and the existing alerts). Delete is never red: it is a plain row in quiet ink, and it asks once with a plain iOS alert (`.alert`, No as the `.cancel` button so it is bold).
5. **Two audiences.** Screens Mom uses are Chinese, big, `.sized` text and v9 components. Editor screens (for whoever edits, mostly Maggie) are plain iOS `Form`s in English with system fonts; they share their pieces (`QuietRow`, `WordChips`, `guideEditorStyle()`), so every editor screen looks the same.
6. **States in the component, not the screen.** Pressed, chosen, disabled (`D.disabled`) and night (`\.evening`) live in the component, so every screen that uses it gets them.
7. **One container per thing.** A two-part switch (`GuideModeSwitch`) is one box with one outline; the chosen half fills edge to edge and is clipped by the box's corners.

### 做法 (photo guides) parts, in `Guides/`
- `GuideParts.swift`: `GuideBackground`, `GuideTopBar`, `GuideIconButton` (the pencil), `GuideWords`, `PulsingArrow` (red arrow + soft 10% circle, still with Reduce Motion), `GuidePhotoView` (4:3, arrow placed relative to the picture), `PhotoCarousel` (dots with ◀ ▶ only for 2 or 3 photos; no counter), `QuietRow`, `WordChips`, `WrapLayout`.
- Reading screens (`GuideScreens.swift`) use the v9 components; editor screens (`GuideEditor.swift`) use the editor pieces above.
