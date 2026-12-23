import Foundation

/// One thing DouDou did for her, so she can see it ("did I write that down?") and open it again.
/// Medicine and what she had translated are never kept here.
struct Done: Codable, Identifiable {
    enum Kind: String, Codable { case opened, wrote, finished, alarm, timer, saved }

    var id = UUID()
    let kind: Kind
    var title: String
    let ref: String            // the to-do, alarm or page it is about: when that goes, this goes too
    var date = Date()

    var icon: String {
        switch kind {
        case .wrote: return "square.and.pencil"
        case .finished: return "checkmark.circle.fill"
        case .alarm: return "alarm.fill"
        case .timer: return "timer"
        case .saved: return "bookmark.fill"
        case .opened:
            if ref.contains("youtube.com") { return "play.rectangle.fill" }
            if ref.contains("uber.com") { return "car.fill" }
            if ref.contains("bustime") { return "bus.fill" }
            return ref.contains("/maps") ? "map.fill" : "magnifyingglass"
        }
    }

    /// What she reads in the list.
    var words: String {
        switch kind {
        case .wrote: return "记下：" + title
        case .finished: return "做好了：" + title
        case .alarm: return "闹钟：" + title
        case .timer: return "计时：" + title
        case .saved: return "收藏：" + title
        case .opened: return title.replacingOccurrences(of: "返屋企", with: "回家")
        }
    }

    /// "下午 3:20" today, then "昨天", then "12月14日".
    var when: String {
        let clock = Calendar.current
        if clock.isDateInToday(date) { return date.clockWords }
        return clock.isDateInYesterday(date) ? "昨天" : date.dayWords
    }

    /// Medicine has its own page.
    static func isPrivate(_ words: String) -> Bool {
        words.range(of: "药|藥|维他命|維他命|胰岛素|胰島素|medicine|medication|pill|vitamin|insulin", options: [.regularExpression, .caseInsensitive]) != nil
    }
}

extension Date {
    /// "下午 3:20"
    var clockWords: String {
        let parts = Calendar.current.dateComponents([.hour, .minute], from: self), hour = parts.hour ?? 0
        let part = hour < 5 ? "凌晨" : hour < 12 ? "早上" : hour < 13 ? "中午" : hour < 18 ? "下午" : "晚上"
        return "\(part) \(hour % 12 == 0 ? 12 : hour % 12):" + String(format: "%02d", parts.minute ?? 0)
    }
    /// "12月14日"
    var dayWords: String {
        let parts = Calendar.current.dateComponents([.month, .day], from: self)
        return "\(parts.month ?? 1)月\(parts.day ?? 1)日"
    }
}

/// Days of the week on screen in English short form, which she is used to from her phone and calendars: Sun … Sat (0 = Sunday).
/// Spoken words stay Cantonese (星期一).
enum WeekName {
    static let letters = ["S", "M", "T", "W", "T", "F", "S"]          // the day circles
    static let full = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]          // what VoiceOver says for them
    static let short = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    /// "Mon–Fri", "Sat & Sun", or "Mon, Wed, Fri".
    static func list(_ days: [Int]) -> String {
        let set = Set(days)
        if set == [1, 2, 3, 4, 5] { return "Mon–Fri" }
        if set == [0, 6] { return "Sat & Sun" }
        return [0, 1, 2, 3, 4, 5, 6].filter { set.contains($0) }.map { short[$0] }.joined(separator: ", ")
    }
    /// "12月19日 Sat"
    static func date(_ date: Date, weekday: Bool = true) -> String {
        let c = Calendar.current.dateComponents([.month, .day, .weekday], from: date)
        return "\(c.month ?? 1)月\(c.day ?? 1)日" + (weekday ? " " + short[((c.weekday ?? 1) - 1) % 7] : "")
    }
}

extension SavedAlarm {
    /// "每天 早上 7:00", or the date for one that rings once: "明天" would be wrong by tomorrow.
    var doneTitle: String {
        if let at { return at.dayWords + " " + at.clockWords }
        let time = Calendar.current.date(bySettingHour: hour, minute: minute, second: 0, of: Date())?.clockWords ?? ""
        return (weekdays.count == 7 ? "每天" : WeekName.list(weekdays)) + " " + time
    }
}

extension Store {
    /// Newest first, one line for each thing.
    func noteDone(_ kind: Done.Kind, _ title: String, ref: String) {
        let title = title.simplified.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !title.isEmpty, !Done.isPrivate(title) else { return forgetDone([ref]) }
        done = Array(([Done(kind: kind, title: title, ref: ref)] + done.filter { $0.ref != ref }).prefix(10))
    }

    /// The to-do was deleted or the alarm cancelled: she mustn't think it is still there.
    func forgetDone(_ refs: [String]) {
        if done.contains(where: { refs.contains($0.ref) }) { done.removeAll { refs.contains($0.ref) } }
    }
}
