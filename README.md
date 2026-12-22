# 咩都得 (Mie Dou Duc)

One button. Mom presses it and speaks Cantonese; 都都 (DouDou) the goat does the task and answers aloud.

## How one request travels

```
She speaks  ->  Listener  ->  Assistant  ->  Rules (what did she mean?)  ->  Actions (do it)  ->  Speaker + Screens
```

The rules only decide. They never touch the iPhone, so every sentence can be tested without a phone.

## Where things are

| Folder | What is in it | Open it to change |
|---|---|---|
| `Rules` | Everything about language, in JavaScript | What he understands and what he says |
| `Conversation` | Listening, speaking, and running one conversation from start to end | When he listens, how he answers |
| `Features` | What happens for each topic: to-dos, medicine, alarms, people, travel, translating | One feature |
| `Services` | The iPhone and the internet: Reminders, alarms, Contacts, maps, weather, buses | How a thing is really done |
| `Models` | What is remembered: settings, saved places, medicines | What is stored |
| `Screens` | What she sees. `Screens/Parts` has shared pieces: buttons, bubbles, colors | Looks |
| `App` | Starting up, and the Talk shortcut | Rarely |
| `TimerOnLockScreen` (next to the app) | The countdown on the lock screen, with pause and cancel. A small add-on that Xcode installs with the app | How it looks when the phone is locked |
| `server` (next to the app) | The Cloudflare helper for bus times, trips (Transit) and Gemini. See `server/README.md`: it deploys from GitHub by itself | Bus and online help |
| `tests`, `evals` (next to the app) | Sentences with the right answer | Add one for every new phrase |

### The rule files

They load in the order of their numbers. `rules-99-decide.js` is the starting point: it passes her words to each topic in turn.

| File | Topic |
|---|---|
| `10-words`, `20-time` | Tidying up what was heard; times, days and the shape of an answer |
| `30-alarms`, `31-todos`, `80-medicine` | Alarms, to-dos, medicine |
| `40-places`, `41-people`, `42-buses`, `43-trips` | Directions, Contacts and calls, buses and subway, trips said step by step |
| `50-lunar`, `52-almanac` | Lunar calendar; good and bad days |
| `51-weather`, `81-sums` | Weather, sums and money |
| `60-search`, `70-english`, `71-translate`, `72-photos` | YouTube and Google, typed English, translating, pictures |
| `90-answers`, `99-decide` | Her answers to his questions; deciding what she wants |

### What he can do

His full list is in `Screens/AbilitiesCard.swift`. She sees it when she asks 「你识做咩」 or "how can you help". Add every new feature there, with one sentence she can say.

## House rules

1. A new phrase goes in one rule file, with a line in `tests/run.js`.
2. A new feature gets its own files: one in `Rules`, one in `Features`, and one in `Services` if it needs the iPhone.
3. `Screens` only show things. They ask `Assistant` to do the work.
4. Text on screen is standard written Chinese. Cantonese is only spoken. The one exception is his greeting on the home page, which is a pun.
5. Contacts and addresses never go to the online helper.
6. Passwords and keys live in Cloudflare, never in these files.

Checking the rules (needs Node): `node tests/run.js`, then `node evals/run.js phrases.js`.

## Putting it on an iPhone

You need a Mac with Xcode 26.1 or later, and an iPhone on iOS 26.1 or later.

1. Open `MieDouDuc.xcodeproj`, choose the iPhone at the top, and press **Run** (⌘R).
2. With a free Apple Account the app stops opening after 7 days. Run it from Xcode again to renew it; her saved things stay.

**A physical button.** Action button: Settings > Action Button > Shortcut > 咩都得 > Talk. Other iPhones: make a shortcut with the 咩都得 "Talk" action, then Settings > Accessibility > Touch > Back Tap.

## When he gets something wrong

Family settings > **7. Things DouDou got wrong** > send the list to Claude. It stays on the iPhone and clears after 30 days.

## Automatic builds

Every pull request and every push to `main` runs `.github/workflows/build.yml` on GitHub:

- **rules** (Linux): `tests/run.js`, `contract.js`, `pending.js`, `tour.js`, `worker.js`, and the evals that should stay 100% right. `phrases8.js` and `phrases10.js` hold known gaps and are only reported.
- **app** (macOS): builds the Xcode project for an iPhone simulator, then runs the four core screen tests: `testHome`, `testAnswerAndTyping`, `testFeatureList` and `testAlarm`. The log, the test report and the `_shots` pictures are attached to the run under **Artifacts**. It is skipped when a change touches only docs, the server or the Node tests, because macOS minutes cost about ten times as much.

A change is done when both are green.

The other screen tests (guided tour, timer, weather, to-do, calculator, flights, directions, how-to, and the feature-list swipe) stay in `MieDouDucUITests/ScreenTests.swift` but don't run on GitHub. Run the one for a feature on the Mac when that feature changes, or all of them (⌘U) before a big visual change, and look at the pictures in `_shots`.
