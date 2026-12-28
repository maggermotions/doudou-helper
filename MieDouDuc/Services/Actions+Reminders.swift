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
    @discardableResult
    func addTask(title: String, due: Date?, hasTime: Bool, repeats: TaskRepeat = TaskRepeat()) async throws -> String {
        guard try await events.requestFullAccessToReminders(), let list = events.defaultCalendarForNewReminders() else {
            throw ActionProblem.remindersNotAllowed
        }
        let item = EKReminder(eventStore: events)
        item.title = title.simplified
        item.calendar = list
        if let due {
            let parts: Set<Calendar.Component> = hasTime ? [.year, .month, .day, .hour, .minute] : [.year, .month, .day]
            item.dueDateComponents = Calendar.current.dateComponents(parts, from: due)
            await ring(item, due, repeats)
        }
        try events.save(item, commit: true)
        scheduleTasks()
        store.noteDone(.wrote, item.title, ref: item.calendarItemIdentifier)
        return item.calendarItemIdentifier
    }

    /// Once: Reminders itself rings. Repeating: this app rings, because Reminders stays quiet until the last one is ticked off.
    func ring(_ item: EKReminder, _ due: Date, _ repeats: TaskRepeat) async {
        guard repeats.every != "other" else {
            item.addAlarm(EKAlarm(absoluteDate: due))
            return
        }
        item.recurrenceRules = nil
        if let note = repeats.note {
            item.notes = note
            if await !allowNotifications() { item.addAlarm(EKAlarm(absoluteDate: due)) }
            return
        }
        if item.notes?.contains(TaskRepeat.moonMark) == true { item.notes = nil }
        guard let rule = repeats.rule else {
            item.addAlarm(EKAlarm(absoluteDate: due))
            return
        }
        item.addRecurrenceRule(rule)
        if await !allowNotifications() { item.addAlarm(EKAlarm(absoluteDate: due)) }
    }

    /// Puts the bells of her repeating things to do in place, and removes those of things that are gone.
    func scheduleTasks() {
        guard EKEventStore.authorizationStatus(for: .reminder) == .fullAccess else { return }
        taskRound += 1
        let round = taskRound
        Task {
            guard let rows = await fetchOpenTasks(events) else { return }
            let center = UNUserNotificationCenter.current()
            let old = await center.pendingNotificationRequests().map(\.identifier).filter { $0.hasPrefix("task|") }
            guard round == taskRound else { return }
            var new: [UNNotificationRequest] = []
            for row in rows where row["ours"] != nil {
                guard let id = row["id"], let due = row["due"].flatMap({ Double($0) }) else { continue }
                let content = UNMutableNotificationContent()
                content.title = "都都提醒你"
                content.body = (row["title"] ?? "").simplified
                content.sound = .default
                content.categoryIdentifier = "task"
                content.userInfo = ["task": id]
                let start = Date(timeIntervalSince1970: due), repeats = Actions.repeats(row)
                let soonest = repeats.moments(from: start).compactMap { Calendar.current.nextDate(after: Date(), matching: $0, matchingPolicy: .nextTime) }.min()
                if repeats.every == "moon" || (soonest.map { $0 < start.addingTimeInterval(-60) } ?? false) {
                    // It starts later, or she has already done today's: the next ones by date, until the app sets the repeating one.
                    var day = start
                    for index in 0..<7 {
                        let parts = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: day)
                        new.append(UNNotificationRequest(identifier: "task|\(id)|day\(index)", content: content, trigger: UNCalendarNotificationTrigger(dateMatching: parts, repeats: false)))
                        guard let next = repeats.next(after: day) else { break }
                        day = next
                    }
                } else {
                    for (index, moment) in repeats.moments(from: start).enumerated() {
                        new.append(UNNotificationRequest(identifier: "task|\(id)|\(index)", content: content, trigger: UNCalendarNotificationTrigger(dateMatching: moment, repeats: true)))
                    }
                }
            }
            let names = Set(new.map(\.identifier))
            center.removePendingNotificationRequests(withIdentifiers: old.filter { !names.contains($0) })
            for request in new { try? await center.add(request) }
        }
    }

    static func repeats(_ row: [String: String]) -> TaskRepeat {
        TaskRepeat(every: row["every"] ?? "", days: (row["days"] ?? "").split(separator: ",").compactMap { Int($0) })
    }

    func taskHasTime(id: String) -> Bool {
        (events.calendarItem(withIdentifier: id) as? EKReminder)?.dueDateComponents?.hour != nil          // a day alone has no hour
    }

    /// Her changes from the form, or the time she told him. No title: it stays the same.
    func changeTask(id: String, title: String?, due: Date?, repeats: TaskRepeat) async throws {
        guard let item = events.calendarItem(withIdentifier: id) as? EKReminder else { throw ActionProblem.notFound }
        if let title { item.title = title.simplified }
        for alarm in item.alarms ?? [] { item.removeAlarm(alarm) }
        item.dueDateComponents = due.map { Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: $0) }
        if let due { await ring(item, due, repeats) } else {
            item.recurrenceRules = nil
            if item.notes?.contains(TaskRepeat.moonMark) == true { item.notes = nil }
        }
        try events.save(item, commit: true)
        store.noteDone(.wrote, item.title, ref: id)
        scheduleTasks()
    }

    /// A repeating one of ours isn't finished for good: it moves on to its next day.
    func moveOn(_ item: EKReminder) -> Bool {
        let repeats = TaskRepeat(item)
        guard (item.alarms ?? []).isEmpty, repeats.rule != nil || repeats.every == "moon", item.dueDateComponents?.hour != nil,
              let due = item.dueDateComponents.flatMap({ Calendar.current.date(from: $0) }), let next = repeats.next(after: due) else { return false }
        item.dueDateComponents = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: next)
        return true
    }

    /// Marks it done, or not done after all.
    func setTask(id: String, done: Bool) throws {
        guard let item = events.calendarItem(withIdentifier: id) as? EKReminder else { throw ActionProblem.notFound }
        if !done && !item.isCompleted { return }      // a repeating one that has already moved on
        if !done || !moveOn(item) { item.isCompleted = done }
        try events.save(item, commit: true)
        if done { store.noteDone(.finished, item.title, ref: id) } else { store.forgetDone([id]) }
        scheduleTasks()
    }

    func renameTask(id: String, title: String) throws {
        guard let item = events.calendarItem(withIdentifier: id) as? EKReminder else { throw ActionProblem.notFound }
        item.title = title.simplified
        try events.save(item, commit: true)
        store.noteDone(.wrote, item.title, ref: id)
        scheduleTasks()
    }

    func deleteTask(id: String) throws {
        guard let item = events.calendarItem(withIdentifier: id) as? EKReminder else { throw ActionProblem.notFound }
        try events.remove(item, commit: true)
        store.forgetDone([id])
        scheduleTasks()
    }

    /// The same reminders, for the list on screen. Asks for permission the first time.
    func todoList() async throws -> [TodoItem] {
        guard try await events.requestFullAccessToReminders() else { throw ActionProblem.remindersNotAllowed }
        return (await fetchOpenTasks(events) ?? []).map { row in
            TodoItem(id: row["id"] ?? "", title: row["title"] ?? "", due: row["due"].flatMap { Double($0) }.map { Date(timeIntervalSince1970: $0) }, timed: row["timed"] != nil, repeats: Actions.repeats(row))
        }
    }

    func finishTask(id: String) throws {
        guard let item = events.calendarItem(withIdentifier: id) as? EKReminder else { throw ActionProblem.notFound }
        if !moveOn(item) { item.isCompleted = true }
        try events.save(item, commit: true)
        store.noteDone(.finished, item.title, ref: id)
        scheduleTasks()
    }

    /// Unfinished reminders, soonest first, in the shape the rules expect.
    func openTasks() async -> [[String: String]] {
        guard EKEventStore.authorizationStatus(for: .reminder) == .fullAccess else { return [] }
        return await fetchOpenTasks(events) ?? []
    }

    static let howToList = "Goo Goo How-to"

    /// Title and notes of everything in that list. nil when there is no such list, or Reminders isn't allowed.
    func readHowTos() async -> [(title: String, notes: String)]? {
        guard EKEventStore.authorizationStatus(for: .reminder) == .fullAccess else { return nil }
        let lists = events.calendars(for: .reminder).filter { isHowToList($0) }
        guard !lists.isEmpty else { return nil }
        let rows = await fetchNotes(events, in: lists)
        return rows.map { (title: $0[0], notes: $0[1]) }
    }

    /// Makes the list, with one example to copy.
    func makeHowToList() async throws {
        guard try await events.requestFullAccessToReminders(), let source = events.defaultCalendarForNewReminders()?.source else { throw ActionProblem.remindersNotAllowed }
        guard !events.calendars(for: .reminder).contains(where: { isHowToList($0) }) else { return }
        let list = EKCalendar(for: .reminder, eventStore: events)
        list.title = Actions.howToList
        list.source = source
        try events.saveCalendar(list, commit: true)
        let example = EKReminder(eventStore: events)
        example.title = "给手机充电 / charge phone, 充电"
        example.notes = "拿出白色的充电线\n把小的一头插进手机下面\n把另一头插到墙上\n看到绿色的电池，就行了"
        example.calendar = list
        try events.save(example, commit: true)
    }
}

// These two sit outside the class because iOS answers them on a background thread.

/// nil when Reminders gave no answer, which is not the same as an empty list.
func fetchOpenTasks(_ events: EKEventStore) async -> [[String: String]]? {
    let lists = events.calendars(for: .reminder).filter { !isHowToList($0) }        // the how-tos are not things to do
    guard !lists.isEmpty else { return [] }
    let search = events.predicateForIncompleteReminders(withDueDateStarting: nil, ending: nil, calendars: lists)
    return await withCheckedContinuation { next in
        events.fetchReminders(matching: search) { found in
            func due(_ item: EKReminder) -> Date {
                item.dueDateComponents.flatMap { Calendar.current.date(from: $0) } ?? .distantFuture
            }
            guard let found else { return next.resume(returning: nil) }
            let sorted = found.sorted { due($0) < due($1) }
            next.resume(returning: sorted.map { item -> [String: String] in
                var row = ["id": item.calendarItemIdentifier, "title": item.title ?? ""]
                if item.dueDateComponents?.hour != nil { row["timed"] = "1" }
                let repeats = TaskRepeat(item)
                if !repeats.every.isEmpty {
                    row["every"] = repeats.every
                    row["days"] = repeats.days.map { String($0) }.joined(separator: ",")
                    if (item.alarms ?? []).isEmpty && row["timed"] != nil && repeats.every != "other" { row["ours"] = "1" }
                }
                if due(item) != .distantFuture { row["due"] = String(due(item).timeIntervalSince1970) }
                return row
            })
        }
    }
}

/// "Goo Goo How-to" (or the older "DouDou How-tos"), "How to", 教学: the list the family writes instructions in.
func isHowToList(_ list: EKCalendar) -> Bool {
    list.title.range(of: "how[- ]?to|教学|教學", options: [.regularExpression, .caseInsensitive]) != nil
}

func fetchNotes(_ events: EKEventStore, in lists: [EKCalendar]) async -> [[String]] {
    let search = events.predicateForReminders(in: lists)
    return await withCheckedContinuation { next in
        events.fetchReminders(matching: search) { found in
            next.resume(returning: (found ?? []).map { [$0.title ?? "", $0.notes ?? ""] })
        }
    }
}
