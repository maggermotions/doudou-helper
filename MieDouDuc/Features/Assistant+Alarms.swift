import SwiftUI
import Translation
import UIKit
import UserNotifications
import WebKit

extension Assistant {
    /// Apple has no official link to its Clock app, so this may be refused.
    func openClock() async {
        if await UIApplication.shared.open(URL(string: "clock-alarm://")!) { return }
        tell("呢度開唔到 Clock。喺主畫面搵返佢。", "這裡打不開 Clock。請在主畫面找它。", en: "iPhone didn't allow opening Clock from here.")
        speak(voice)
    }

    /// "早上 7:00", "明天 · 起床"
    func alarmWords(_ alarm: SavedAlarm, spoken: Bool = false) -> (time: String, day: String) {          // spoken: Chinese weekday names; on screen: Mon, Tue
        let clock = Calendar.current
        let hour = alarm.at.map { clock.component(.hour, from: $0) } ?? alarm.hour
        let minute = alarm.at.map { clock.component(.minute, from: $0) } ?? alarm.minute
        let time = clock.date(bySettingHour: hour, minute: minute, second: 0, of: Date())?.clockWords ?? ""
        var day: String
        if let date = alarm.at {
            day = clock.isDateInToday(date) ? "今天" : clock.isDateInTomorrow(date) ? "明天"
                : spoken ? date.formatted(Date.FormatStyle(locale: Locale(identifier: "zh-Hans")).month().day().weekday()) : WeekName.date(date)
        } else if alarm.weekdays.count == 7 {
            day = "每天"
        } else {
            let names = ["日", "一", "二", "三", "四", "五", "六"]
            day = spoken ? "每周" + alarm.weekdays.map { names[$0] }.joined(separator: "、") : WeekName.list(alarm.weekdays)
        }
        if let total = alarm.timer { day = "计时 " + brain.length(total) }
        for date in (alarm.skips ?? []) where date >= clock.startOfDay(for: Date()) {
            day += " · " + (clock.isDateInToday(date) ? "今天" : clock.isDateInTomorrow(date) ? "明天" : date.formatted(Date.FormatStyle(locale: Locale(identifier: "zh-Hans")).month().day())) + "不响"
        }
        if !alarm.label.isEmpty { day += " · " + brain.written(alarm.label) }
        return (time, day)
    }

    /// A new time for the same alarm: same days, same name.
    func move(_ alarm: SavedAlarm, to time: Date) {
        hush()
        let clock = Calendar.current
        let hour = clock.component(.hour, from: time), minute = clock.component(.minute, from: time)
        var fresh = SavedAlarm(label: alarm.label)
        if let old = alarm.at {
            var date = clock.date(bySettingHour: hour, minute: minute, second: 0, of: old) ?? old
            while date <= Date() { date = clock.date(byAdding: .day, value: 1, to: date) ?? date.addingTimeInterval(86400) }
            fresh.at = date
        } else {
            fresh.hour = hour
            fresh.minute = minute
            fresh.weekdays = alarm.weekdays
        }
        Task {
            do {
                try await actions.setAlarms([fresh], replacing: [alarm.id])
            } catch {
                couldNot("較唔到鬧鐘，原本嗰個仲喺度。", "鬧鐘改不了，原來的還在。", en: "Could not change the alarm. Check that alarms are allowed in Settings > Apps > 咩都得.")
                speak(voice)
            }
        }
    }

    /// From the list: new time and days for one alarm. Its name stays.
    func change(_ alarm: SavedAlarm, to picked: SavedAlarm) {
        hush()
        Task {
            do {
                try await actions.setAlarms([picked], replacing: [alarm.id])
            } catch {
                couldNot("較唔到鬧鐘，原本嗰個仲喺度。", "鬧鐘改不了，原來的還在。", en: "Could not change the alarm. Check that alarms are allowed in Settings > Apps > 咩都得.")
                speak(voice)
            }
        }
    }

    /// From the wheels: she has seen the time, so he doesn't ask again.
    func pickAlarm(_ picked: SavedAlarm, asked: String) {
        var alarm = picked
        let old = alarmEditing
        if old != nil || !alarm.label.isEmpty {
            // the name box on the wheels already holds what she wants
        } else if asked.range(of: "起身|起床|叫醒|wake|get up", options: [.regularExpression, .caseInsensitive]) != nil {
            alarm.label = "起床"
        } else if let why = asked.range(of: "(?<=提我|提醒我).+", options: .regularExpression) {
            alarm.label = brain.written(String(asked[why]))
        }
        beginTurn()
        speaker.stop()
        pending = nil
        let there = store.alarms.contains { $0.id != old?.id && $0.timer == nil && $0.at == alarm.at && $0.hour == alarm.hour && $0.minute == alarm.minute && Set($0.weekdays) == Set(alarm.weekdays) }
        let words = alarmWords(picked), when = words.day + " " + words.time, heard = alarmWords(picked, spoken: true)
        let aloud = [("明天", "聽日"), ("今天", "今日"), ("每天", "每日"), ("每周", "逢星期"), ("早上", "朝早"), ("晚上", "夜晚")].reduce(heard.day + heard.time) { $0.replacingOccurrences(of: $1.0, with: $1.1) }
        phase = .thinking
        let thisVisit = visit
        Task {
            do {
                if !there {
                    try await actions.setAlarms([alarm], replacing: old.map { [$0.id] } ?? [])
                    lastAlarm = (id: alarm.id, at: Date())
                }
                guard visit == thisVisit else { return }
                if !there && old == nil { thumbsUp = Date() }          // only a new one
                tell(there ? "呢個鬧鐘已經有喇，\(aloud)會響。" : old != nil ? "改好喇，\(aloud)會響。" : "較好喇，\(aloud)會響。", there ? "這個鬧鐘已經有了，\(when)會響。" : old != nil ? "改好了，\(when)會響。" : "設好了，\(when)會響。", en: there ? "That alarm is already set." : old != nil ? "Alarm changed." : "Alarm set.")
                await openList()          // the new alarm, with all the others
            } catch {
                guard visit == thisVisit else { return }
                couldNot("鬧鐘未較到。", "鬧鐘沒有設好。", en: "The alarm wasn't set. Allow Alarms for this app in Settings.")
            }
            refreshHome()
            speak(voice) { AudioSession.release() }
        }
    }

    /// From the list: a new alarm, made on the same wheels as changing one.
    func addAlarm(_ picked: SavedAlarm) {
        hush()
        Task {
            do {
                try await actions.setAlarms([picked], replacing: [])
                lastAlarm = (id: picked.id, at: Date())
                thumbsUp = Date()
            } catch {
                couldNot("鬧鐘未較到。", "鬧鐘沒有設好。", en: "The alarm wasn't set. Allow Alarms for this app in Settings.")
                speak(voice)
            }
        }
    }

    func delete(_ alarm: SavedAlarm) {
        hush()
        guard actions.cancelAlarms([alarm.id]) else { return alarmStuck() }
        let words = alarmWords(alarm)
        offerUndo("已删掉 " + words.time + " 闹钟") { [self] in
            Task {
                try? await actions.setAlarms([alarm], replacing: [])
                refreshHome()
            }
        }
    }

    /// A skipped day goes back to ringing: 「明天照响」.
    func ringAgain(_ alarm: SavedAlarm, on day: Date) {
        hush()
        Task {
            do { try await actions.unskipAlarm(alarm.id, on: day) } catch {
                couldNot("改唔到呢個鬧鐘。", "這個鬧鐘改不了。", en: "Could not change the alarm.")
                speak(voice)
            }
        }
    }

    /// What she just deleted stays on screen with 「撤销」 for ten seconds.
    func offerUndo(_ words: String, restore: @escaping () -> Void) {
        let offer = UndoOffer(words: words, restore: restore)
        withAnimation { undoOffer = offer }
        Task {
            try? await Task.sleep(for: .seconds(10))
            if undoOffer?.id == offer.id { withAnimation { undoOffer = nil } }
        }
    }

    func undoDelete() {
        guard let offer = undoOffer else { return }
        withAnimation { undoOffer = nil }
        offer.restore()
        UIImpactFeedbackGenerator(style: .medium).impactOccurred()
    }

    func alarmStuck() {
        couldNot("取消唔到呢個鬧鐘，佢可能仲會響。", "這個鬧鐘取消不了，可能還會響。", en: "iPhone refused to cancel the alarm. It may still ring.")
        speak(voice)
    }

    /// The "Mom Alarm" shortcut isn't there or didn't work. His own alarm is already set, so nothing is lost.
    func clockFailed() {
        waitingForClock = false
        store.useClockApp = false              // from now on he sets his own, without opening Shortcuts
        guard clockTrial != nil else {
            couldNot("鬧鐘未較到。", "鬧鐘沒有設好。", en: "The alarm wasn't set. Allow Alarms for this app in Settings.")
            speak(voice)
            return
        }
        clockTrial = nil
        thumbsUp = Date()                      // his own new alarm is set
        english = "The \"Mom Alarm\" shortcut didn't work, so DouDou set his own alarm. It will ring. He won't use the Clock app from now on."
        refreshHome()
        speak(clockDoneWords ?? spoken("較好喇。", "設好了。")) { AudioSession.release() }
    }

    /// Back from Shortcuts without an answer, which is what happens when the shortcut doesn't exist.
    func checkClock() {
        guard waitingForClock else { return }
        Task {
            try? await Task.sleep(for: .seconds(1.5))
            if waitingForClock { clockFailed() }
        }
    }
}
