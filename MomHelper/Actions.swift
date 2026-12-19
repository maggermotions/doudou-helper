import ActivityKit
import AlarmKit
import AVFoundation
import EventKit
import Speech
import SwiftUI
import UserNotifications

nonisolated struct HelperAlarmInfo: AlarmMetadata {}

enum ActionProblem: Error { case alarmsNotAllowed, remindersNotAllowed, notFound }

/// Does things on the iPhone: alarms, Reminders, opening other apps.
@MainActor
final class Actions {
    private let events = EKEventStore()
    private let store = Store.shared

    // MARK: Alarms

    func setAlarms(_ alarms: [SavedAlarm], replacing old: [UUID]) async throws {
        guard try await AlarmManager.shared.requestAuthorization() == .authorized else { throw ActionProblem.alarmsNotAllowed }
        var added: [UUID] = []
        do {
            for alarm in alarms {
                try await schedule(alarm)
                added.append(alarm.id)
                store.alarms.append(alarm)
                addBackup(alarm)
            }
        } catch {
            cancelAlarms(added)      // never leave half of a request behind
            throw error
        }
        cancelAlarms(old)            // remove the old alarm only once the new one is safely set
    }

    private func schedule(_ alarm: SavedAlarm) async throws {
        let title = alarm.label.isEmpty ? "闹钟" : alarm.label.simplified
        let alert = AlarmPresentation.Alert(title: LocalizedStringResource(stringLiteral: title))
        let attributes = AlarmAttributes<HelperAlarmInfo>(
            presentation: AlarmPresentation(alert: alert),
            metadata: HelperAlarmInfo(),
            tintColor: Color.jade
        )
        let when: Alarm.Schedule
        if let date = alarm.at {
            when = .fixed(date)
        } else {
            let names: [Locale.Weekday] = [.sunday, .monday, .tuesday, .wednesday, .thursday, .friday, .saturday]
            when = .relative(.init(
                time: .init(hour: alarm.hour, minute: alarm.minute),
                repeats: .weekly(alarm.weekdays.map { names[$0] })
            ))
        }
        let configuration = AlarmManager.AlarmConfiguration<HelperAlarmInfo>.alarm(schedule: when, attributes: attributes)
        _ = try await AlarmManager.shared.schedule(id: alarm.id, configuration: configuration)
    }

    func cancelAlarms(_ ids: [UUID]) {
        for id in ids { try? AlarmManager.shared.cancel(id: id) }
        let keys = ids.flatMap { id in (0...7).map { "\(id.uuidString)-\($0)" } }
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: keys)
        store.alarms.removeAll { ids.contains($0.id) }
    }

    /// Some developers report AlarmKit alarms ringing late, so a normal notification is set for the same time.
    private func addBackup(_ alarm: SavedAlarm) {
        let content = UNMutableNotificationContent()
        content.title = alarm.label.isEmpty ? "闹钟" : alarm.label.simplified
        content.body = "时间到了"
        content.sound = .default
        var times: [(DateComponents, Bool)] = []
        if let date = alarm.at {
            times = [(Calendar.current.dateComponents([.year, .month, .day, .hour, .minute, .second], from: date), false)]
        } else if alarm.weekdays.count == 7 {
            times = [(DateComponents(hour: alarm.hour, minute: alarm.minute), true)]
        } else {
            times = alarm.weekdays.map { (DateComponents(hour: alarm.hour, minute: alarm.minute, weekday: $0 + 1), true) }
        }
        for (index, time) in times.enumerated() {
            let trigger = UNCalendarNotificationTrigger(dateMatching: time.0, repeats: time.1)
            UNUserNotificationCenter.current().add(
                UNNotificationRequest(identifier: "\(alarm.id.uuidString)-\(index)", content: content, trigger: trigger)
            )
        }
    }

    // MARK: Apple's own Clock app (optional)

    /// Only Apple's Shortcuts app may add alarms to the Clock app, so this hands the time to a shortcut
    /// called "Mom Alarm" (see README). Clock alarms carry no date, so it suits one alarm in the next 24 hours.
    func clockAppURL(for alarms: [SavedAlarm], replacing old: [UUID]) -> URL? {
        guard store.useClockApp, old.isEmpty, alarms.count == 1, let date = alarms[0].at,
              date.timeIntervalSinceNow < 24 * 3600,
              Calendar.current.component(.second, from: date) == 0 else { return nil }
        let time = DateFormatter()
        time.locale = Locale(identifier: "en_US_POSIX")
        time.dateFormat = "h:mm a"
        func encode(_ s: String) -> String { s.addingPercentEncoding(withAllowedCharacters: .alphanumerics) ?? s }
        return URL(string: "shortcuts://x-callback-url/run-shortcut?name=\(encode("Mom Alarm"))&input=text&text=\(encode(time.string(from: date)))"
            + "&x-success=\(encode("momhelper://clock-ok"))&x-cancel=\(encode("momhelper://clock-failed"))&x-error=\(encode("momhelper://clock-failed"))")
    }

    // MARK: Reminders

    func addTask(title: String, due: Date?, hasTime: Bool) async throws {
        guard try await events.requestFullAccessToReminders(), let list = events.defaultCalendarForNewReminders() else {
            throw ActionProblem.remindersNotAllowed
        }
        let item = EKReminder(eventStore: events)
        item.title = title.simplified
        item.calendar = list
        if let due {
            let parts: Set<Calendar.Component> = hasTime ? [.year, .month, .day, .hour, .minute] : [.year, .month, .day]
            item.dueDateComponents = Calendar.current.dateComponents(parts, from: due)
            item.addAlarm(EKAlarm(absoluteDate: due))
        }
        try events.save(item, commit: true)
    }

    func finishTask(id: String) throws {
        guard let item = events.calendarItem(withIdentifier: id) as? EKReminder else { throw ActionProblem.notFound }
        item.isCompleted = true
        try events.save(item, commit: true)
    }

    /// Unfinished reminders, soonest first, in the shape brain.js expects.
    func openTasks() async -> [[String: String]] {
        guard EKEventStore.authorizationStatus(for: .reminder) == .fullAccess else { return [] }
        return await fetchOpenTasks(events)
    }

    // MARK: Permissions

    /// Asks for everything at once, so a family member can approve it before handing the phone over.
    /// Returns the names of anything that was refused.
    func askForPermissions() async -> [String] {
        var refused: [String] = []
        if !(await AVAudioApplication.requestRecordPermission()) { refused.append("Microphone") }
        if !(await askForSpeech()) { refused.append("Speech Recognition") }
        if (try? await AlarmManager.shared.requestAuthorization()) != .authorized { refused.append("Alarms") }
        if (try? await events.requestFullAccessToReminders()) != true { refused.append("Reminders") }
        if (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound])) != true { refused.append("Notifications") }
        return refused
    }
}

// These two sit outside the class because iOS answers them on a background thread.

private func fetchOpenTasks(_ events: EKEventStore) async -> [[String: String]] {
    let search = events.predicateForIncompleteReminders(withDueDateStarting: nil, ending: nil, calendars: nil)
    return await withCheckedContinuation { next in
        events.fetchReminders(matching: search) { found in
            func due(_ item: EKReminder) -> Date {
                item.dueDateComponents.flatMap { Calendar.current.date(from: $0) } ?? .distantFuture
            }
            let sorted = (found ?? []).sorted { due($0) < due($1) }
            next.resume(returning: sorted.map { ["id": $0.calendarItemIdentifier, "title": $0.title ?? ""] })
        }
    }
}

private func askForSpeech() async -> Bool {
    await withCheckedContinuation { next in
        SFSpeechRecognizer.requestAuthorization { next.resume(returning: $0 == .authorized) }
    }
}
