# 咩都得 DouDou style guide

This file is a copy of the DouDou design system (https://claude.ai/artifact/BZTvoCGEk5ixSLC4dJXkmT), which is the one source of truth. If the two ever differ, the design system wins; fix this file and the code to match it.

咩都得 (Mie Dou Duc) is an iPhone voice helper for an older, mainly Cantonese-speaking mom. 都都 (DouDou) the goat does tasks; 咕咕 (Goo Goo) the goose does translation, reading text, the almanac and the how-tos. One big red talk button; voice in, Cantonese voice out; simplified Chinese on screen.

In code the values live in `Screens/Parts/DouDouTheme.swift`, `Screens/Parts/Theme.swift` (`D.Space`, `D.Tap`, `D.Radius`, `D.Icon`, `D.Text`, `Color.` names) and `Screens/Parts/Components.swift`; the button looks are in `Screens/Parts/Buttons.swift`. Use those names, never a bare number.

## The idea

Surface the phone's useful features to an older lady who isn't tech- or English-savvy: intuitive, inviting, carried by cute characters. **Don't reinvent the wheel.** Where iPhone already has a pattern she may know (Clock's day letters, Sunday-first weeks, Weather, Reminders), follow it. One tap to talk, never press-and-hold; listening stops after 3 s of quiet. Confirm before acting (「啱唔啱?」).

## She can always back out

- **Every action has two different exits:** a yes that goes ahead (Set, Save, Add, Delete) and a way out. A step with only a yes is not finished.
- Every action she opens (add, change, a form, a question) has one plain **✕ 取消 (Cancel)**, always in the same place: directly under the main button. Where it can also be deleted, 取消 (left) and 删掉 (right) share that one row (`CancelDeleteRow`).
- Cancel closes it and changes nothing. Only the main button (Save, Set, Add) or Delete changes anything.
- Cancel is its ✕ and words, no box.
- Never use "Keep" (不改, 不删, 不加) or "Back" for this job. The top-left Back is for moving between screens.

## Words

- On screen: simplified standard written Chinese. Spoken: Cantonese (Mandarin by setting). Her quoted words in 「」 may stay Cantonese.
- English words she knows stay English: Back, Google, YouTube, Bus, min, To-Dos, Settings, Subway, °F. Days on screen: Mon, Tue… (spoken 星期一). English lines only with the EN toggle.
- Short and kind. Medicine: read the exact words, never summarise a dose. Never tell her to ask family or anyone else for help (Maggie, 2026-12-26).

## Colour: one meaning each (Day)

**Dark jade is for important actions** (Maggie, 2026-12-23): anything she most needs to find and press is solid `Color.jade` with white words, for example the home bubble's 看都都的本领 button and the calculator's ÷ × − + =.

Three rules decide every case:
1. **Press = green, red = a short fixed list, read = warm.** Anything she can tap is jade or pale jade. Words on paper are ink on warm surfaces.
2. **No colour alone.** Chosen = solid jade with white words, against white with a jade outline. No check marks on chosen chips or pills.
3. **A shadow means a box that holds things. A jade fill means a button.** White cards have the one soft shadow (`CardBackground`, `.card()`); the talk button, the 3 home tiles and DouDou's bubble keep their own depth. Buttons are flat: no shadow and no outline. Text, icons (the pencil too), status pills, chips and pick lists never have a shadow. A shadow sits on the box itself, never on the words inside it.

| Colour | Code | Used for | Never |
|---|---|---|---|
| Red | `Color.ring` #C73B33 | 咩都得 title, talk button, the 911 and 988 emergency buttons, missed (没记录) pill and undo bar (soft red fill `softRed` + 1 pt red line), the 做法 photo arrow, error messages, the red welcome bubble (a medicine is waiting) | delete, cancel, calling family (that is jade), icons, prices, chosen/on states, progress |
| Deep red | `Color.deepRed` #8F211C | the talk button while listening; screen titles on the Wi-Fi and answer pages; the title after sunset | |
| Jade | `Color.jade` #056B5C | the main button, chosen chips and days, chosen tab underline, links, 改, toggles, progress, icon marks, and the 1 pt outline of chips, day circles, fields and the round keyboard button | decoration, containers, button outlines |
| Celadon | `Color.celadon` #D5E9DD | a pale button or an unchosen chip while pressed, icon disc, done pill, pressed list row | a button at rest; text other than `jadeInk` |
| Pale jade | `Color.paleJade` #E9F4EE | every button that is not the main one | cards, bubbles |
| Not available | `DouDouTheme.offFill` #ECECEA, `offWords` #6B625C | a pale button that can't be used yet | anything else |
| Jade ink | `Color.jadeInk` #05524A | words on pale buttons and on chips that are not chosen; the main button while pressed | |
| Divider | `Color.divider` #E9F4EE | list dividers (between white and the pressed row) | |
| Ink | `Color.ink` #422114 / `D.quietInk` 75 % | all words; values in rows (5 min, prices, 2 项) are ink, **regular weight** (except the bus minutes number, semibold) | red or jade numbers |
| White at 65% | `weather-card` | the weather answer card only, so the sky shows through | any other card |
| Warm paper | `cream`, `parchment`, `gold` | page; bubbles and read-only cards keep the gold line and glow | control outlines |
| Yellow | `D.alert` #FFE7A3 | flashlight bar only | icons, discs |
| Warning yellow | `Color.warnYellow` #FFC21A | the warning triangle on a food label (`WarningMark`) | fills, buttons, text |
| Blue | tile palettes | Bus tile, MTA line colours, the Wi-Fi iOS picture (data) | general accent |

Home tiles keep their own blue / yellow / green palettes (`TileColors`). One icon disc for list rows. Answer buttons have no disc: the icon sits beside the words, at their size and colour; only a face and the Google logo keep a circle.

Night: out of scope for this guide.

## Text

Text steps, set at **Standard**. Settings: Standard ×1.0, Large ×1.1, XL ×1.25, then times the iPhone's own text size, clamped 0.9 to 1.55 (`DouDouScaleResolver`, used by `.sized` and by every component). Mom's phone will be Large or XL.

| Step | Code | Size | Weight | Use |
|---|---|---|---|---|
| title | `D.Text.title` | 34 | heavy | 咩都得 and the big numbers (37°F) |
| screen title | `D.Text.screenTitle` | 22 | semibold | the name at the top of a screen |
| talk | `D.Text.talk` | 28 | semibold | big words: answers, translations, alarm and timer digits |
| talk button | `D.Text.talkButton` (`TalkBar`) | 24 | bold | the talk button's words |
| tab / chip | `D.Text.tab` (`TabbedCard`, `DouDouChip`) | 15 | semibold when chosen, else regular | tab names, chip words |
| heading | `D.Text.heading` (`GroupSection`) | 17 | semibold | headings and questions above a card |
| pill | `D.Text.pill` (`StatusPill`) | 12 | semibold | status pills |
| body | `D.Text.body` | 17 | semibold / regular | buttons, row titles (semibold); DouDou's words and her own words (regular) |
| note | `D.Text.note` | 17 | semibold | dates, warnings |
| small | `D.Text.small` | 13 | regular | second lines, tile details, example sentences 「」, English lines, captions |

- Every size goes through `.sized(D.Text.x, weight)`; say which token each text uses. Never a size of your own.
- An icon beside words takes the words' step; an icon on its own uses `D.Icon.small` 15, `regular` 22 or `large` 28, also through `.sized`.
- Exceptions: the alarm wheels use fixed 26 / 22 pt (scaled text blurs in the wheel); editor screens (for Maggie: Family settings, setup, guide editor) are plain iOS `Form`s in English with iOS text styles.
- A long answer stays 17 and scrolls; it never shrinks.

## Spacing (`D.Space`, 4 pt grid)

line 2 · inline 4 · **gap 10** (between siblings) · inset 12 (inside a card or bubble) · edge 16 (screen side margin; the gap above the talk row, except home, which uses 48) · section 24 (full-page screens only).

## Sizes (`D.Tap`, `D.Icon`)

| What | Code | Size |
|---|---|---|
| Smallest press area | `D.Tap.min` | 44 |
| Button (every button, answers included) | `D.Tap.button` | 44 tall |
| List row (`ListRow`) | `D.Tap.row` | at least 48, with 12 (`inset`) above and below the words. A second line that carries the fact (an alarm’s day) is 17 ink |
| Choice chip | `D.Tap.chip` | 42 tall (the one exception to the 44 press area) |
| Emergency (911, 988) | `D.Tap.emergency` | 72 |
| Talk button | `D.Tap.talk` | 80, capsule; keyboard button (`D.Tap.keyboard`) is a 44 circle on its right |
| Icon disc | `D.Icon.disc` | 32, celadon with jade mark. Grows with text size, never past 40; the mark stops with it |

## Corners (`D.Radius`)

**8 pt for every box** (`box`): cards, buttons, chips, fields, alert bars. **Speech bubbles and home tiles 18** (`bubble`, `tile`). Talk button and status pills are capsules; icon discs are circles. A card's corners clip everything inside it.

## Components and their states

| Component | Look | Pressed | Chosen | Disabled |
|---|---|---|---|---|
| Main: `DouDouButton(look: .main)` | flat jade, white semibold words | `jadeInk` fill, no shrink | — | 40 % |
| Other: `.other` | flat pale jade, jade-ink semibold words | celadon fill | — | grey fill, grey words |
| Delete, inside the question: `.delete` | as Other, with a trash can and quiet ink words | celadon fill | — | — |
| Emergency: `.emergency` (911 and 988 only) | red, white words, 72 tall | deep red fill | — | — |
| `AddButton` | a ring with a plus, then only the noun; Main or Other | as its look | — | — |
| `DeleteLink`, see others | words only, no box: quiet ink with a trash can; jade with a › | pale jade box | — | — |
| Cancel (取消): `CancelButton` | no box: ✕ and words in jade semibold, English line under it, full width, 44 tall | pale jade box | — | — |
| `DouDouChip` | white, jade-ink words, jade line | celadon fill (chosen: `jadeInk` fill) | solid jade, white words, no check mark | 40 % |
| `DayCircles` | 38 circles S M T W T F S in 44 press areas, coloured as chips | as chips | as chips | 40 % |
| `ListCard` + `ListRow` | white card, soft shadow, **no outline**; dividers (`divider`) start under the words, none after the last row | `celadon` fill edge to edge, clipped by the card | — | 40 % |
| `TabbedCard` (feature list) | tabs are plain words on the same white card; chosen tab jade with a 3 pt jade underline; strip scrolls sideways at XL | darker square, no shrink | jade + underline | — |
| `StatusPill` | 吃了 celadon · 还没到 white + outline · 没记录 soft red + red line | — | — | — |
| `SpeechBubble` | white, gold line, warm glow, tail to the speaker (the home welcome bubble is warm cream `parchment` by day, as is the calculator's number display) | — | — | — |
| `PageDots` | 10 pt dots, `gap` apart, under something that swipes: jade for the page on screen, gold at half strength for the rest. Not a button | — | — | — |
| `UndoAlertBar` | soft red, 1 pt red line, ink words, underlined 撤销 | — | — | — |
| `TalkBar` | red lacquer capsule 80 | 10 % darker | listening: deep red | busy: pale |
| Text field (`DouDouField`, `.fieldBox`) | white, jade 1 pt, 44 tall, 17 pt words | — | focus: jade 2 pt | 40 % |

### Buttons

- **One main button per screen,** except DouDou's answers and the translation screens (below). Everything else is Other. A form that opens on a list brings its own main button, so the list's Add turns pale until it closes.
- **All button words are semibold,** with or without a box. The colours come from the button's look (`ButtonFill`), never from the screen.
- **Add:** a ring with a plus (a bare ＋ reads as 十), then only the noun in Chinese: 闹钟, 药, 提醒. The English line keeps "Add alarm". VoiceOver says the whole phrase. A rounded rectangle, never a pill.
- **Answers under DouDou are Main** (dark jade): every answer that does something (Maggie, 2026-12-24). Only a way out (不要, 不用, 都不是, 以后都不用, 不对) is Other; 911 and 988 stay red.
- **Translation screens: every button is Main** (dark jade): camera, translated photo, the close-up and their problem screens, except 看原文 / 看中文 (See English), which is Other (Maggie, 2026-12-26).
- **Either/or actions share one row** (Maggie, 2026-12-26): when she picks one of them, they sit two to a row in equal widths, where it makes sense; a third goes on the second row, full width. Two stack only when the words don't fit. A 911 or 988 button always has its own row. "See others" is jade words with a ›.
- **Not part of the button set** (they keep their own look): the talk button, home tiles, calculator keys, the flashlight and magnifier tool buttons, the recent-people cards, and iPhone rows in editor screens.
- **Calling family is jade.** Only 911 and 988 are red.
- **Delete is quiet ink with a trash can,** never red and never green. It asks once in place (`AskToDelete`): Delete is pale, with ✕ 取消 (Cancel) under it, no box.
- **Cancel and Delete in one row** (`CancelDeleteRow`): under the main button of an alarm or to-do she is changing, ✕ 取消 on the left and 删掉 on the right, `gap` between. 删掉 asks in the same place, 取消 still on the left.

### Headings

Headings sit above a card, outside it, at 17 semibold. Look for a component before building a view; build a missing one once, in a shared file.

## Feature list (都都的本领)

One `TabbedCard`: 常用 · 查一查 · 去哪里 · 提醒 · 消遣. Opens on 常用. Tap a tab or swipe sideways; the page slides like turning a page. Each page ends with 「下一组：<next> →」; 常用 ends with 「找不到？直接问都都」. Six 常用 rows chosen by recent use (starters 天气, Bus, 打电话, 闹钟, 带路, 看照片).

## Weather hours

A `TabbedCard` with two tabs, 今天 (sun) and 明天 (sunrise), over the hour rows. She taps a tab or swipes sideways (`.swipePages`, 50 pt and clearly sideways); the rows slide like turning a page. `PageDots` sit under the card. A day further off shows its hours with no tab chosen and no dots.

## Days of the week

Mon, Tue… in lists; the day circles say S M T W T F S, Sunday first, for alarms and medicines alike (`DayCircles`; full names for VoiceOver). Alarm quick choices 一次 · 每天 · 周一至五 · 周末.

## Photo of a label
Nutrition and ingredients: a `TabbedCard` (营养 · 成分), only when the photo has both; otherwise one `ListCard`. Rows are `ListRow`. A warning is `WarningMark` (a yellow triangle with an ink "!") just before the number; no tinted row, no red. The Nutrition tab's icon is a fork and knife. A nutrition row shows the amount only; tapping it reads the amount and the share of a day. A row the label gives only a percent for shows 占一天 N%. An ingredient we can explain has a down arrow (up while open) and opens in place; everyday or unknown ones have none. One ingredient list shows ten, then 看全部成分; two lists in one picture show all. Allergy words are ordinary rows.

## Guide pointer and photo arrow

Guide pointer: a white glove, first finger up (`TourGlove`, `D.Hand`): ink outline 1.5 pt, soft shadow down and right, 40 pt tall. The fingertip rests low on the button; now and then a thin 22 pt ring shows round it for 0.2 s (steady with Reduce Motion). It glides to the next button. 做法 photos: pulsing red arrow with a soft 25 % circle, 3 pt stem, still with Reduce Motion.

## Design check before any UI change

1. Mock the whole component first (all states, icons, example lines), get a yes, then code.
2. One thing = one container: one outline (or none), one corner radius, children clipped.
3. Pressed state fits the thing exactly: rows fill edge to edge, buttons in their own shape.
4. Chosen vs not chosen obvious without colour alone.
5. Gestures work over the whole thing, buttons included.
6. States in the component: normal, pressed, chosen, disabled.
7. Tokens only. 8. Check it on screen (simulator or CI screenshots) and say what was not checked.

## Layout rules

- **Pad once.** A container and its child never both pad the same side. A negative padding means something above pads twice.
- **Bubbles hug their words.** No minimum heights: a one-line answer is a one-line bubble.
- **One gap above the talk button.** The last row of content sits `edge` (16) above the talk row. Home is the exception: its tiles sit `D.Home.talkGap` (48) above it.
- **Home, bottom up** (Maggie, 2026-12-23): talk button; 48; the three tiles, `D.Home.tileHeight` (128); 12 to 都都, who takes whatever room is left (never under `goatMin`); 12; the bubble. The greeting is the same two lines muted or not, so nothing jumps.
- **Home tiles keep one text size** at every text setting. The title is centred at the top; the number, or the words in its place, stands `D.Home.tileValueFoot` (40) above the bottom in all three; the place or English line hangs under it. Titles: Bus, 天气, To-Do.
- **No status text over the talk button.** The button's own caption says what to do.
- **Side by side beats stacked.** Only stack when the words don't fit.
- **One container per thing.** One outline (or none), one corner radius, children clipped to it. No loose shapes on top of other shapes.
- **Pressed states fit the thing.** A list row fills edge to edge, clipped by its card. A button highlights in its own shape.
- **Chosen vs not chosen** is obvious without colour alone: solid fill against white with an outline, never a tint of the same colour.
- **Gestures work over the whole thing,** including buttons (swipe over a row, not just the gaps).
- **Not spacing:** drawing offsets, stroke insets, the sleeping "z"s and mascot art sizes stay as numbers, with a comment.

## Reusing components

1. Look for a component first: `NavTopBar` or `GuideTopBar` for the top row; `ListCard` + `ListRow` (+ `IconDisc`) for lists; `DouDouButton` for buttons (`.main` do this, `.other` everything else except Cancel, which has no box), `AddButton` to add, `DeleteLink` + `AskToDelete` to delete, `CancelButton` to back out (`CancelDeleteRow` where it can also be deleted), `DouDouChip` and `DayCircles` to choose; `DouDouTag` for a small capsule tag; `SpeechBubble` or `GuideWords` for words on warm paper.
2. Build a new one only when none fits, once, in a shared file.
   Anything laid out as a list or table of rows uses `ListCard` + `ListRow`. A row may differ only when it is special and that was raised and agreed in the spec, design or build. A list to tick off uses the row's tick circle, not a disc as well.
3. Tap areas are at least 44 pt, even when the picture is small.
4. Editor screens (for whoever edits, mostly Maggie) are plain iOS forms in English with system fonts. Mom's screens are Chinese, with the `D.Text` steps.

## Data we keep

Only what a feature needs, on her phone only; never sent to the AI helper or the server.
- 常用: for each feature, a count and the last date it was used (feature names only, never her words). The six shown change at most once a day.
- 最近帮你做了: her last 10 actions (no medicine, no private sentences).
- Steps: read from Health when she asks; nothing stored.

## Characters

DouDou appears in one pose per moment (Assets › Mascots): on his cloud at home, listening with gold rings, thinking, sorry, scholar, traveller (with Goo Goo on the plane ticket screens, `GoatVacation`, 140 pt), with notes, chef, abacus, asleep 11 pm to 6 am, AI armour. On the weather card he wears a sweater on ice (`GoatCold`) at 32 °F or below, and a summer shirt with a fan (`GoatHot`) above 88 °F. Goo Goo reads scrolls for how-tos and holds the compass for the almanac (a lantern at night). When translating (a photo or talking with someone) Goo Goo holds two streams of light (`GooGooFuse`): beside the bubble on a photo, big above the words when talking. From 5 to 11 pm he relaxes with a straw on his cloud at home (`GoatRelaxCloud`). He gives a 2 s thumbs up (`GoatThumbsUp`) when she creates a new alarm or reminder. After 15 s of talking his listening picture dozes on the grass (`GoatDozeGrass`); it is only a picture, and listening goes on. Hidden DouDou is a tiny cloud that may turn up once a day on a Goo Goo almanac or how-to page, never at night, in the guide or while anything is going on: tap while he peeks to catch him, tap while he hides and he gets away, and he leaves after 10 s or anything else she does (still, peeking, with Reduce Motion).
