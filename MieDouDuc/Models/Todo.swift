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

/// One line of her to-do list, which lives in Apple's Reminders app.
struct TodoItem: Identifiable {
    let id: String
    let title: String
    let due: Date?
    var timed = true            // false: a day without a time
    var repeats = TaskRepeat()
    var done = false
}

/// How often a thing to do comes back.
struct TaskRepeat: Equatable {
    var every = ""              // empty: once. daily, weekly, monthly, yearly, moon (lunar days), or other (made in the Reminders app; left as it is)
    var days: [Int] = []        // weekly: 0 = Sunday; empty: the day it first falls on. moon: 1 and 15 of the lunar month

    /// The coming days with their lunar day. Filled in when the app opens, because the iPhone's own lunar calendar is sometimes a day off.
    static var lunar: [(day: Date, lunar: Int)] = []
    static let moonMark = "都都农历:"          // Apple's Reminders can't repeat by the lunar calendar, so it's written in the notes

    init(every: String = "", days: [Int] = []) {
        self.every = every
        self.days = days
    }

    init(_ item: EKReminder) {
        if let notes = item.notes, let mark = notes.range(of: TaskRepeat.moonMark + "[0-9,]+", options: .regularExpression) {
            every = "moon"
            days = notes[mark].dropFirst(TaskRepeat.moonMark.count).split(separator: ",").compactMap { Int($0) }
            return
        }
        guard let rule = item.recurrenceRules?.first else { return }
        days = (rule.daysOfTheWeek ?? []).map { $0.dayOfTheWeek.rawValue - 1 }.sorted()
        every = "other"
        guard rule.interval == 1, rule.recurrenceEnd == nil, rule.setPositions == nil, rule.daysOfTheMonth == nil, rule.monthsOfTheYear == nil else { return }
        switch rule.frequency {
        case .daily: every = "daily"
        case .weekly: every = "weekly"
        case .monthly where days.isEmpty: every = "monthly"
        case .yearly where days.isEmpty: every = "yearly"
        default: break
        }
    }

    var rule: EKRecurrenceRule? {
        switch every {
        case "daily": return EKRecurrenceRule(recurrenceWith: .daily, interval: 1, end: nil)
        case "weekly":
            let week = days.compactMap { EKWeekday(rawValue: $0 + 1) }.map { EKRecurrenceDayOfWeek($0) }
            return EKRecurrenceRule(recurrenceWith: .weekly, interval: 1, daysOfTheWeek: week.isEmpty ? nil : week, daysOfTheMonth: nil, monthsOfTheYear: nil, weeksOfTheYear: nil, daysOfTheYear: nil, setPositions: nil, end: nil)
        case "monthly": return EKRecurrenceRule(recurrenceWith: .monthly, interval: 1, end: nil)
        case "yearly": return EKRecurrenceRule(recurrenceWith: .yearly, interval: 1, end: nil)
        default: return nil
        }
    }

    /// The moments on the clock when it should ring.
    func moments(from due: Date) -> [DateComponents] {
        let clock = Calendar.current
        var time = DateComponents(hour: clock.component(.hour, from: due), minute: clock.component(.minute, from: due))
        switch every {
        case "daily": return [time]
        case "weekly":
            let week = days.isEmpty ? [clock.component(.weekday, from: due) - 1] : days
            return week.map { DateComponents(hour: time.hour, minute: time.minute, weekday: $0 + 1) }
        case "monthly":
            time.day = clock.component(.day, from: due)
            return [time]
        case "yearly":
            time.day = clock.component(.day, from: due)
            time.month = clock.component(.month, from: due)
            return [time]
        default: return []
        }
    }

    /// What goes in the reminder's notes. nil for everything but lunar days.
    var note: String? { every == "moon" ? words + " (" + TaskRepeat.moonMark + days.map { String($0) }.joined(separator: ",") + ")" : nil }

    func next(after due: Date) -> Date? {
        let from = max(due, Date())
        if every == "moon" {
            let clock = Calendar.current, hour = clock.component(.hour, from: due), minute = clock.component(.minute, from: due)
            return TaskRepeat.lunar.lazy.filter { days.contains($0.lunar) }.compactMap { clock.date(bySettingHour: hour, minute: minute, second: 0, of: $0.day) }.first { $0 > from }
        }
        return moments(from: due).compactMap { Calendar.current.nextDate(after: from, matching: $0, matchingPolicy: .nextTime) }.min()
    }

    /// 初一, 十五, 廿三
    static func moonName(_ day: Int) -> String {
        let digits = ["十", "一", "二", "三", "四", "五", "六", "七", "八", "九"]
        switch day {
        case 1...10: return "初" + digits[day % 10]
        case 11...19: return "十" + digits[day % 10]
        case 20: return "二十"
        case 21...29: return "廿" + digits[day % 10]
        default: return "三十"
        }
    }

    var words: String {
        switch every {
        case "daily": return "每天"
        case "weekly":
            if days.isEmpty { return "每个星期" }
            return "每个星期 " + WeekName.list(days)
        case "monthly": return "每个月"
        case "moon": return "每个农历" + days.map(TaskRepeat.moonName).joined(separator: "、")
        case "yearly": return "每年"
        case "other": return "重复"
        default: return ""
        }
    }
}

/// The form for one thing to do: what, and when she wants to be reminded.
struct TaskDraft {
    var id: String?             // nil: a new one
    var title = ""
    var remind = true
    var when = TaskDraft.nextHour
    var repeats = TaskRepeat()
    var past: Bool { remind && when <= Date() }
    var ready: Bool { !title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty && !past }

    static var nextHour: Date {
        let later = Date().addingTimeInterval(3600)
        return Calendar.current.date(bySetting: .minute, value: 0, of: later) ?? later
    }
}
