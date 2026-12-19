# 咩都得 (Mom Helper)

One button. Mom presses it, speaks Cantonese, and 都都 (DouDou) the goat does the task and answers aloud.

**Status:** the language rules pass 411 test phrases. The iPhone code has not been compiled yet, so the first build in Xcode may show a few errors. Send them to Claude to fix.

## 1. Put it on an iPhone

You need a Mac with Xcode 26.1 or later, and an iPhone on iOS 26.1 or later (iPhone 11 or newer).

1. Open `MomHelper.xcodeproj`.
2. Click **MomHelper** in the left column, then **Signing & Capabilities**. Choose your Apple Account as the Team, and change the bundle identifier to something of your own, such as `com.yourname.momhelper`.
3. Plug in the iPhone, pick it at the top of the window and press **Run**. The phone will walk you through turning on Developer Mode and trusting your account.
4. The family settings open the first time. Allow the permissions and add her home address.

**A free Apple Account only keeps the app working for 7 days**, then you have to run it from Xcode again. Use the free account while testing. Before she relies on it, join the Apple Developer Program, where a build lasts up to a year.

To reach the family settings later, press and hold the small gear for one second.

## 2. Set up the physical button

- **Action button** (iPhone 15 Pro, and iPhone 16 or later): Settings > Action Button > Shortcut > 咩都得 > Talk.
- **Any other supported iPhone:** Shortcuts app > + > add the 咩都得 "Talk" action > save as "Talk". Then Settings > Accessibility > Touch > Back Tap > Double Tap > Talk. She taps the back of the phone twice.

If the phone is locked, it still has to unlock before the app opens.

To see English under the Chinese, tap **EN** at the top left. It stays on until you tap it again, and DouDou still speaks Cantonese.

## 3. Test before she uses it

1. Family settings > **Try a sentence without speaking**. This also works in the Mac's iPhone simulator.
2. Speak to it on a real iPhone.
3. Set alarms a few hours ahead and overnight, with the phone locked. Some developers report AlarmKit alarms ringing late, so the app also sends a normal notification at the same time. Do not make this her only medication reminder until it has proved itself.

## 4. Optional: use Apple's Clock app for alarms

Only Apple's Shortcuts app can add alarms to Clock, so this takes one shortcut:

1. Shortcuts app > + > name it exactly `Mom Alarm`.
2. Add **Get Dates from Input**, with Shortcut Input as its input.
3. Add **Create Alarm** and set its time to the Dates from step 2.
4. Run it once and allow everything it asks.
5. Turn on **Use Apple's Clock app** in the family settings and test it.

This covers one-time alarms in the next 24 hours. Repeating alarms and timers stay in 咩都得. She cannot change or cancel Clock alarms by voice.

## What she can say

| Cantonese | Meaning |
|---|---|
| 听朝七点叫我起身 | Wake me at 7 tomorrow |
| 每日朝早八点同夜晚八点提我食药 | Medicine at 8 AM and 8 PM every day |
| 十分钟后叫我 | Call me in ten minutes |
| 将七点嘅闹钟改做八点 | Move the 7:00 alarm to 8:00 |
| 取消闹钟 | Cancel an alarm |
| 我有咩闹钟 | What alarms do I have? |
| 记低买牛奶 | Write down: buy milk |
| 今日有咩要做 | What do I have to do? |
| 买咗牛奶 | I bought the milk (checks it off) |
| 搭 bus 去唐人街 | Transit to Chinatown |
| 揸车去 Costco | Drive to Costco |
| 返屋企 | Go home |
| 附近有咩药房 | Pharmacies nearby |
| 入 gas | Find the nearest gas station |
| 开 WeChat | Open WeChat (or YouTube, Google, Google Maps) |
| 番茄炒蛋要咩材料 | Google the ingredients for a dish |
| 再嚟一次 | Pick a recent place or search to do again |
| 点样用吸尘机 | How do I use the vacuum? (your steps, or YouTube) |

The screen always shows standard written Chinese (simplified). DouDou says the same thing out loud in Cantonese, or in Mandarin if you choose that under **Language**. Uber opens with the trip filled in; she presses the button there herself.

She can speak Cantonese, Mandarin or a mix, with English words dropped in (bus, gas, alarm, list). DouDou keeps names like Google and YouTube in English. DouDou listens in the language set under **Language** first, and if that makes no sense he tries the same sound again in the other one. Switching language halfway through a sentence is the hardest case, so test it with her.

She presses once to start and once more to finish, on screen or with the physical button. If she forgets, DouDou reminds her after 5 quiet seconds, then goes ahead with what he heard. To make it stop by itself instead, change **Listening** in the family settings.

She answers questions with 啱 / 唔啱, or with the big on-screen buttons.

## Improving it

Family settings has a list called **Things DouDou didn't understand**. Tap **Send this list** and share it with Claude to teach him those sentences. It stays on the iPhone, clears after 30 days, and can be deleted. Let her know it is there.

## How it fits together

- `brain.js`: everything about language. To teach it a new phrase, edit this file and add a line to `tests/run.js`. Check with `node tests/run.js`.
- `Listener.swift`, `Speaker.swift`: Cantonese speech in and out, using Apple's built-in services. Speech may be sent to Apple to be turned into text.
- `Actions.swift`: alarms, Reminders and permissions.
- `Assistant.swift`: runs the conversation.
- `Assets.xcassets`: the goat pictures and app icon. To change his look, replace the PNG inside `GoatOnCloud` or `GoatFace` and keep the file name.
- `HomeView.swift`: her screen. `FamilyView.swift`: yours.
