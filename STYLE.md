# 咩都得 / MieDouDuc style guide

## The idea

Surface the smartphone's common, useful features to an elderly lady who isn't tech- or English-savvy: intuitive, inviting, carried by a cast of cute characters (都都, 咕咕). **Don't reinvent the wheel.** Where iPhone already has a pattern she may have seen (Clock's day letters, Sunday-first weeks, the Weather app, Reminders), follow it; change it only when it's genuinely hard for her.

Big text, big targets, no wasted space. When in doubt, check this file before adding padding.

The numbers live in code as `D.Space`, `D.Tap` and `D.Radius` in `Screens/Parts/Theme.swift`. Use those names, never a bare number.

## Spacing (`D.Space`)

| Name | Points | Use it for |
|---|---|---|
| `side` | 16 | Left/right screen margin. Set once on the main screen; children add none. |
| `card` | 12 | Inside padding of a card or bubble. |
| `cards` | 8 | Gap between two cards, and the typing bar's top/bottom. |
| `buttons` | 8 | Gap between two buttons, side by side or stacked. |
| `tight` | 4 | Gap between a block and the thing right after it (page top, guide card bottom, red row bottom). |

Rules:
- **Pad once.** A container and its child never both pad the same side. No `+20` then `-20` tricks; a negative padding is a sign something above is padding twice.
- **Groups 12, items 8.** Inside a group (buttons, chips, tiles) use 8. Between groups use 12 at most.
- **No empty space above the red button.** The last answer button sits about 10 pt above it.
- **No status text over the red button.** The button's own caption says what to do.
- **Side by side beats stacked.** Two answer buttons in one row take half the height of two stacked; only stack when the words don't fit.

## Tap targets (`D.Tap`)

| Name | Points | Use it for |
|---|---|---|
| `min` | 44 | The smallest anything she can press (Back, 跳过, EN, mute). Never smaller. |
| `secondary` | 52 | Guide card buttons, small secondary buttons. |
| `answer` | 56 | Answer buttons under DouDou's words. |
| `emergency` | 72 | 911 / emergency buttons. |
| `talk` | 88 | The red talk button. Always the biggest thing on screen. |

The keyboard button is a plain 56 × 56 circle with the keyboard icon only, right of the red button. The red button takes the rest of the row, so its width never changes.

Inside cards (alarm, timer, to-do forms): choice chips and text fields are 44 tall, the main save button 52, wheels 120 tall, card padding 12, gaps 8.

## Corners (`D.Radius`)

Chip 14, button 20, card 24.

## Text

- Main words 20 pt bold. Notes 17. English lines 15 (13 in the status line). Never smaller than 13.
- Screen text is simplified standard written Chinese. Speech is Cantonese. Her own quoted words in 「」 may stay Cantonese.
- English words she knows stay English: Back, Google, YouTube, bus, min, To-Dos, Settings, Subway.

## Days of the week

On screen, English short forms (she reads them on her phone): Mon, Tue… in lists and summaries; single letters S M T W T F S, Sunday first like her iPhone's Clock and Calendar, in the alarm day picker (38-pt circles in 44-pt tap areas, full names as accessibility labels). Quick choices in Chinese: 一次 · 每天 · 周一至五 · 周末. Spoken: always Chinese (星期一).

## Feature list (都都的本领)

Five tabs, all visible, in one row: 常用 · 查一查 · 去哪里 · 提醒 · 消遣, each a list of rows with an example. Always opens on 常用. Tap a tab, or swipe clearly sideways: the page slides across like turning a page. Each page ends with 「下一组：<next tab> →」; 常用 ends with 「找不到？直接问都都」.

## Data we keep

Only what a feature needs, on her phone only; never sent to the AI helper or the server.
- 常用: for each feature, a count and the last date it was used (feature names only, never her words). Recent uses count more (half weight every 2 weeks). The six shown change at most once a day; before she has used much, the starters are 天气, Bus, 打电话, 闹钟, 带路, 看照片. No pins, no settings.
- 最近帮你做了: her last 10 actions (no medicine, no private sentences).
- Steps: read from Health when she asks; nothing stored.

## Guide pointer

A green triangle (`#1FB854`) with a white 3 pt edge, 34 × 40. Its tip touches the button's edge and bounces 20 pt.

## Colours

Red button `Color.ring`, guide jade `Color.jade`, warning yellow `D.alert`. Ink on white never fainter than `D.quietInk` (7.7 : 1).
