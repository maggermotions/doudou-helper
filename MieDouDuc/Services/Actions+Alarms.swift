import AVFoundation
import ActivityKit
import AlarmKit
import Contacts
import ContactsUI
import CoreLocation
import EventKit
import MapKit
import Speech
import SwiftUI
import UIKit
import UserNotifications
import Vision

extension Actions {
    func setAlarms(_ alarms: [SavedAlarm], replacing old: [UUID]) async throws {
        guard try await AlarmManager.shared.requestAuthorization() == .authorized else { throw ActionProblem.alarmsNotAllowed }
        var added: [UUID] = []
        do {
            for alarm in alarms {
                try await schedule(alarm)
                added.append(alarm.id)
                store.alarms.append(alarm)
                if alarm.timer == nil { addBackup(alarm) }          // a timer can be paused; a second ring couldn't
            }
        } catch {
            cancelAlarms(added)      // never leave half of a request behind
            throw error
        }
        cancelAlarms(old)            // remove the old alarm only once the new one is safely set
        noteDone(alarms)
    }

    func noteDone(_ alarms: [SavedAlarm]) {
        for alarm in alarms where !Done.isPrivate(alarm.label) {
            if let total = alarm.timer { store.noteDone(.timer, Assistant.shared.brain.length(total), ref: alarm.id.uuidString) } else { store.noteDone(.alarm, alarm.doneTitle, ref: alarm.id.uuidString) }
        }
    }

    /// Quiet on one day; the alarm itself stays. iPhone's weekly alarms have no days off, so that weekday is taken out,
    /// and single rings stand in for it in the weeks after. Once the day has passed, everything goes back to normal.
    func skipAlarm(_ id: UUID, on day: Date) async throws {
        guard try await AlarmManager.shared.requestAuthorization() == .authorized else { throw ActionProblem.alarmsNotAllowed }
        guard let before = store.alarms.first(where: { $0.id == id }), before.at == nil else { throw ActionProblem.notFound }
        let today = Calendar.current.startOfDay(for: Date())
        let skips = (before.skips ?? []).filter { $0 >= today } + [Calendar.current.startOfDay(for: day)]
        do {
            try await setAgain(id, skips: skips)
        } catch {
            try? await setAgain(id, skips: before.skips)          // back as it was: better one ring too many than none
            throw error
        }
    }

    /// The day is no longer quiet: the alarm rings on it again.
    func unskipAlarm(_ id: UUID, on day: Date) async throws {
        guard try await AlarmManager.shared.requestAuthorization() == .authorized else { throw ActionProblem.alarmsNotAllowed }
        guard let before = store.alarms.first(where: { $0.id == id }) else { throw ActionProblem.notFound }
        let left = (before.skips ?? []).filter { !Calendar.current.isDate($0, inSameDayAs: day) }
        try await setAgain(id, skips: left.isEmpty ? nil : left)
    }

    private func setAgain(_ id: UUID, skips: [Date]?) async throws {
        guard let index = store.alarms.firstIndex(where: { $0.id == id }) else { return }
        silence(store.alarms[index])
        store.alarms[index].skips = skips
        store.alarms[index].extraIDs = nil
        let alarm = store.alarms[index]
        try await schedule(alarm)
        addBackup(alarm)
    }

    /// Takes the rings of one alarm away, without taking it off her list.
    private func silence(_ alarm: SavedAlarm) {
        for id in [alarm.id] + (alarm.extraIDs ?? []) { try? AlarmManager.shared.cancel(id: id) }
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: Actions.backupNames(alarm.id))
    }

    static func backupNames(_ id: UUID) -> [String] { (0...40).map { "\(id.uuidString)-\($0)" } }

    /// After a new iPhone or a restore, her list comes back but the alarms themselves may not. Puts back any that are missing.
    func restoreAlarms() async {
        guard !store.alarms.isEmpty, AlarmManager.shared.authorizationState == .authorized, let real = try? AlarmManager.shared.alarms else { return }
        let there = Set(real.map(\.id)), today = Calendar.current.startOfDay(for: Date())
        for alarm in store.alarms where !there.contains(alarm.id) {
            if let date = alarm.at, date.timeIntervalSinceNow < 60 { continue }
            if alarm.pausedLeft != nil { continue }
            if alarm.at == nil && alarm.steadyDays.isEmpty && alarm.skips != nil { continue }         // only single rings just now
            try? await schedule(alarm)
        }
        // A day off has passed: the whole week rings again.
        for alarm in store.alarms {
            guard let skips = alarm.skips, skips.contains(where: { $0 < today }) else { continue }
            let ahead = skips.filter { $0 >= today }
            try? await setAgain(alarm.id, skips: ahead.isEmpty ? nil : ahead)
        }
    }

    func schedule(_ alarm: SavedAlarm) async throws {
        if alarm.timer != nil, let date = alarm.at { return try await countDown(alarm, until: date) }
        if let date = alarm.at { return try await place(alarm.id, alarm, .fixed(date)) }
        let names: [Locale.Weekday] = [.sunday, .monday, .tuesday, .wednesday, .thursday, .friday, .saturday]
        let days = alarm.steadyDays
        if !days.isEmpty {
            try await place(alarm.id, alarm, .relative(.init(
                time: .init(hour: alarm.hour, minute: alarm.minute),
                repeats: .weekly(days.map { names[$0] })
            )))
        }
        guard alarm.skips?.isEmpty == false else { return }
        var extra: [UUID] = []
        for date in alarm.standIns {
            let id = UUID()
            try await place(id, alarm, .fixed(date))
            extra.append(id)
            if let index = store.alarms.firstIndex(where: { $0.id == alarm.id }) { store.alarms[index].extraIDs = extra }
        }
    }

    private func place(_ id: UUID, _ alarm: SavedAlarm, _ when: Alarm.Schedule) async throws {
        let title = alarm.label.isEmpty ? "Alarm" : "Alarm · " + alarm.label.simplified
        let alert = AlarmPresentation.Alert(title: LocalizedStringResource(stringLiteral: title))
        let attributes = AlarmAttributes<HelperAlarmInfo>(
            presentation: AlarmPresentation(alert: alert),
            metadata: HelperAlarmInfo(label: alarm.label.simplified),
            tintColor: Color.jade
        )
        let configuration = AlarmManager.AlarmConfiguration<HelperAlarmInfo>.alarm(schedule: when, attributes: attributes)
        _ = try await AlarmManager.shared.schedule(id: id, configuration: configuration)
    }

    /// A timer shows its countdown on the lock screen, with pause and cancel (TimerOnLockScreen).
    private func countDown(_ alarm: SavedAlarm, until date: Date) async throws {
        let name = alarm.label.simplified
        let title = LocalizedStringResource(stringLiteral: name.isEmpty ? "时间到了" : name + "：时间到了")
        let running = LocalizedStringResource(stringLiteral: name.isEmpty ? "计时" : name)
        let attributes = AlarmAttributes<HelperAlarmInfo>(
            presentation: AlarmPresentation(
                alert: AlarmPresentation.Alert(title: title),
                countdown: AlarmPresentation.Countdown(title: running, pauseButton: AlarmButton(text: "暂停", textColor: .white, systemImageName: "pause.fill")),
                paused: AlarmPresentation.Paused(title: "暂停了", resumeButton: AlarmButton(text: "继续", textColor: .white, systemImageName: "play.fill"))
            ),
            metadata: HelperAlarmInfo(label: name),
            tintColor: Color.jade
        )
        let configuration = AlarmManager.AlarmConfiguration<HelperAlarmInfo>.timer(duration: max(1, date.timeIntervalSinceNow), attributes: attributes)
        _ = try await AlarmManager.shared.schedule(id: alarm.id, configuration: configuration)
    }

    func pauseTimer(_ id: UUID) {
        guard let index = store.alarms.firstIndex(where: { $0.id == id }), store.alarms[index].pausedLeft == nil, let end = store.alarms[index].at else { return }
        do {
            try AlarmManager.shared.pause(id: id)
            store.alarms[index].pausedLeft = max(1, end.timeIntervalSinceNow)
        } catch { print("The timer couldn't be paused:", error) }
    }

    func resumeTimer(_ id: UUID) {
        guard let index = store.alarms.firstIndex(where: { $0.id == id }), let left = store.alarms[index].pausedLeft else { return }
        do {
            try AlarmManager.shared.resume(id: id)
            store.alarms[index].at = Date().addingTimeInterval(left)
            store.alarms[index].pausedLeft = nil
        } catch { print("The timer couldn't go on:", error) }
    }

    /// She may have paused, resumed or cancelled a timer on the lock screen.
    func syncTimers() {
        guard store.alarms.contains(where: { $0.timer != nil }), let real = try? AlarmManager.shared.alarms else { return }
        var shown: [UUID: AlarmPresentationState.Mode] = [:]
        for activity in Activity<AlarmAttributes<HelperAlarmInfo>>.activities { shown[activity.content.state.alarmID] = activity.content.state.mode }
        for alarm in store.alarms where alarm.timer != nil {
            guard let index = store.alarms.firstIndex(where: { $0.id == alarm.id }) else { continue }
            guard let now = real.first(where: { $0.id == alarm.id }) else {
                store.alarms.remove(at: index)
                continue
            }
            if now.state == .paused, alarm.pausedLeft == nil {
                var left = (alarm.at ?? Date()).timeIntervalSinceNow
                if case .paused(let stopped)? = shown[alarm.id] { left = stopped.totalCountdownDuration - stopped.previouslyElapsedDuration }
                store.alarms[index].pausedLeft = max(1, left)
            } else if now.state == .countdown, let left = alarm.pausedLeft {
                var end = Date().addingTimeInterval(left)
                if case .countdown(let running)? = shown[alarm.id] { end = running.fireDate }
                store.alarms[index].at = end
                store.alarms[index].pausedLeft = nil
            }
        }
    }

    /// Follows the timers for as long as the app is open.
    func watchTimers() {
        guard !Actions.watching else { return }
        Actions.watching = true
        Task { for await _ in AlarmManager.shared.alarmUpdates { syncTimers() } }
    }

    private static var watching = false

    /// One that refuses to go stays on her list, because it may still ring.
    @discardableResult
    func cancelAlarms(_ all: [UUID]) -> Bool {
        var ids: [UUID] = []
        for id in all {
            for extra in store.alarms.first(where: { $0.id == id })?.extraIDs ?? [] { try? AlarmManager.shared.cancel(id: extra) }
            do {
                try AlarmManager.shared.cancel(id: id)
                ids.append(id)
            } catch {
                let stillThere = (try? AlarmManager.shared.alarms)?.contains { $0.id == id } ?? false
                if !stillThere { ids.append(id) }          // it had already rung or was never there
            }
        }
        let keys = ids.flatMap { Actions.backupNames($0) }
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: keys)
        store.forgetDone(ids.map { $0.uuidString })
        store.alarms.removeAll { ids.contains($0.id) }
        return ids.count == all.count
    }

    /// Some developers report AlarmKit alarms ringing late, so a normal notification is set for the same time.
    func addBackup(_ alarm: SavedAlarm) {
        let content = UNMutableNotificationContent()
        content.title = alarm.label.isEmpty ? (alarm.timer == nil ? "闹钟" : "计时到了") : alarm.label.simplified
        content.body = "时间到了"
        content.sound = .default
        var times: [(DateComponents, Bool)] = []
        if let date = alarm.at {
            times = [(Calendar.current.dateComponents([.year, .month, .day, .hour, .minute, .second], from: date), false)]
        } else if alarm.steadyDays.count == 7 {
            times = [(DateComponents(hour: alarm.hour, minute: alarm.minute), true)]
        } else {
            times = alarm.steadyDays.map { (DateComponents(hour: alarm.hour, minute: alarm.minute, weekday: $0 + 1), true) }
        }
        if alarm.at == nil && alarm.skips?.isEmpty == false {
            times += alarm.standIns.map { (Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: $0), false) }
        }
        for (index, time) in times.enumerated() {
            let trigger = UNCalendarNotificationTrigger(dateMatching: time.0, repeats: time.1)
            UNUserNotificationCenter.current().add(
                UNNotificationRequest(identifier: "\(alarm.id.uuidString)-\(index)", content: content, trigger: trigger)
            )
        }
    }

    /// Only Apple's Shortcuts app may add alarms to the Clock app, so this hands the time to a shortcut
    /// called "Mom Alarm" (see README). Clock alarms carry no date, so it suits one alarm in the next 24 hours.
    func clockAppURL(for alarms: [SavedAlarm], replacing old: [UUID]) -> URL? {
        guard store.useClockApp, old.isEmpty, alarms.count == 1, alarms[0].timer == nil, let date = alarms[0].at,
              date.timeIntervalSinceNow < 24 * 3600,
              Calendar.current.component(.second, from: date) == 0 else { return nil }
        let time = DateFormatter()
        time.locale = Locale(identifier: "en_US_POSIX")
        time.dateFormat = "h:mm a"
        func encode(_ s: String) -> String { s.addingPercentEncoding(withAllowedCharacters: .alphanumerics) ?? s }
        return URL(string: "shortcuts://x-callback-url/run-shortcut?name=\(encode("Mom Alarm"))&input=text&text=\(encode(time.string(from: date)))"
            + "&x-success=\(encode("momhelper://clock-ok"))&x-cancel=\(encode("momhelper://clock-failed"))&x-error=\(encode("momhelper://clock-failed"))")
    }
}
