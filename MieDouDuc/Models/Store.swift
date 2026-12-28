import CoreGraphics
import Foundation

struct SavedAlarm: Codable, Identifiable {
    var id = UUID()
    var label = ""
    var at: Date?             // one-time alarm
    var hour = 0              // repeating alarm
    var minute = 0
    var weekdays: [Int] = []  // 0 = Sunday
    var timer: Double?        // counting down: how long it was set for, in seconds
    var pausedLeft: Double?   // a paused timer: the seconds still to go
    var skips: [Date]?        // days on which the repeating one stays quiet, once
    var extraIDs: [UUID]?     // single rings that stand in for the skipped weekday in the weeks after

    /// A timer that is running or paused.
    var counting: Bool { timer != nil && (pausedLeft != nil || (at ?? .distantPast) > Date()) }

    /// The skipped weekdays in the next five weeks, without the skipped days themselves.
    var standIns: [Date] {
        let clock = Calendar.current, skipped = skips ?? []
        let out = Set(skipped.map { clock.component(.weekday, from: $0) - 1 })
        return (0..<35).compactMap { clock.date(byAdding: .day, value: $0, to: clock.startOfDay(for: Date())) }
            .filter { day in out.contains(clock.component(.weekday, from: day) - 1) && weekdays.contains(clock.component(.weekday, from: day) - 1) && !skipped.contains { clock.isDate($0, inSameDayAs: day) } }
            .compactMap { clock.date(bySettingHour: hour, minute: minute, second: 0, of: $0) }
            .filter { $0 > Date() }
    }

    /// The weekdays that go on ringing every week.
    var steadyDays: [Int] {
        let out = Set((skips ?? []).map { Calendar.current.component(.weekday, from: $0) - 1 })
        return weekdays.filter { !out.contains($0) }
    }
}

struct HowTo: Codable, Identifiable {
    var id = UUID()
    var title = ""
    var keywords = ""         // separated by spaces or commas
    var steps = ""            // one step per line
    var source: String?       // as written in the shared Reminders list

    /// The example that is always there: how to use DouDou. The family's own how-tos come after it, and it steps aside if they write one with the same name.
    static let douDou: HowTo = {
        var h = HowTo()
        h.id = UUID(uuidString: "00000000-0000-0000-0000-0000000000A1") ?? UUID()
        h.title = "用都都"
        h.keywords = "點用都都 點樣用都都 都都點用 都都點樣用 點用咩都得 咩都得點用 how to use doudou use doudou 怎么用都都"
        h.steps = [
            "按一下红色按钮，等他听，然后说出你想问的。",
            "说完，再按一下红色按钮，或者说「唔该」。",
            "想打字，按红色按钮旁边的键盘图案。",
            "想看都都会做什么，按「看都都的本领」。",
            "主页还有 Bus、天气、To-Do 三个按钮，按一下就看到。",
            "听不懂的时候，说「搵救兵」，请 AI 帮忙。不要说个人或敏感的资料。",
            "想再看一次新手指南，说「教我点用都都」。"
        ].joined(separator: "\n")
        return h
    }()

    var stepList: [String] {
        steps.split(separator: "\n").map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
    }
    /// With a comma, "charge phone, battery" is two names. Without one, every word is a name.
    var keywordList: [String] {
        if source != nil { return keywords.components(separatedBy: CharacterSet(charactersIn: ",，、")).map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty } }
        return keywords.components(separatedBy: CharacterSet(charactersIn: " ,,、")).filter { !$0.isEmpty }
    }
}

/// One medicine in a reminder.
struct Medicine: Codable, Identifiable {
    var id = UUID()
    var name = ""
    var notes: [String] = []    // the ready-made ones, such as 饭后吃
    var other = ""              // anything else, in the family's words

    var note: String { (notes + [other.trimmingCharacters(in: .whitespaces)]).filter { !$0.isEmpty }.joined(separator: "，") }
}

/// Medicines taken together, with the times and days.
struct MedReminder: Codable, Identifiable {
    var id = UUID()
    var meds = [Medicine()]
    var times = [480]                     // minutes after midnight
    var days = [0, 1, 2, 3, 4, 5, 6]      // 0 = Sunday
    var since = Date()                    // doses before this were never asked about
}

/// What she answered for one dose.
struct DoseRecord: Codable {
    var at = Date()
    var took: [String] = []
    var skipped: [String] = []
    var ids: [UUID]?            // the medicines those names belong to, so correcting a name doesn't lose the answer
}

/// One dose on one day.
struct Dose: Identifiable {
    let reminder: MedReminder
    let minutes: Int
    let day: Date               // its midnight
    let record: DoseRecord?

    var id: String { Dose.key(reminder.id, minutes, day) }
    var due: Date { Calendar.current.date(bySettingHour: minutes / 60, minute: minutes % 60, second: 0, of: day) ?? day }
    /// The ones she hasn't answered for.
    var left: [Medicine] {
        let answered = (record?.took ?? []) + (record?.skipped ?? []), known = record?.ids ?? []
        return reminder.meds.filter { !answered.contains($0.name) && !known.contains($0.id) }
    }

    static func key(_ reminder: UUID, _ minutes: Int, _ day: Date) -> String {
        let d = Calendar.current.dateComponents([.year, .month, .day], from: day)
        return String(format: "%04d-%02d-%02d", d.year ?? 0, d.month ?? 0, d.day ?? 0) + "|\(reminder.uuidString)|\(minutes)"
    }
}

/// A city whose weather she keeps an eye on.
/// A place the family filled in: "妈妈家" and its address.
struct Place: Codable, Identifiable {
    var id = UUID()
    var name = ""
    var address = ""
    var phone: String?
}

struct City: Codable, Identifiable {
    var id = UUID()
    var name: String          // as she calls it
    var english: String
    var lat: Double
    var lon: Double
}

/// A place or search she opened, so she can do it again.
/// Somebody she called through DouDou (the iPhone lets no app read the Phone app's own history). Newest first.
struct Called: Codable, Identifiable {
    var id: String { phone }
    var name: String
    var phone: String
    var date = Date()
}

struct Recent: Codable, Identifiable {
    var id = UUID()
    var title: String
    var url: String
    var date = Date()
    var count: Int? = 1        // how many times she has opened it
}

/// Something she said that DouDou could not make sense of.
/// One time Google's AI was asked: what she said, what it suggested, and whether DouDou then understood.
struct AIUse: Codable, Identifiable {
    var id = UUID()
    var heard: String
    var suggested: String
    var used: Bool
    var date = Date()
}

struct Missed: Codable, Identifiable {
    var id = UUID()
    var heard: String
    var otherLanguage = ""     // what the second try, in the other language, heard
    var did: String?           // what he did instead, when the family marked it as wrong
    var date = Date()
}

/// Sizes in STYLE.md are written for Standard (title 34, screen titles 28, talk button 21, body and note 17, small 13).
enum TextSizes {
    /// The size set at Standard, times her step (1.0 / 1.1 / 1.25, `DouDouTextScale`). For UIKit text; SwiftUI text uses `.sized`.
    static func points(_ size: CGFloat, _ setting: Int) -> CGFloat {
        let steps = DouDouTextScale.allCases
        guard steps.indices.contains(setting) else { return size }
        return (size * steps[setting].rawValue).rounded()
    }
}

/// What she reads: always standard written Chinese, whichever language DouDou speaks.
func written(_ words: String) -> String { words.simplified }

/// What she hears: the Cantonese or the Mandarin wording, following the family setting.
@MainActor
func spoken(_ cantonese: String, _ mandarin: String) -> String {
    Store.shared.mandarin ? mandarin : cantonese
}

/// Everything the app remembers, kept on this iPhone only.
@MainActor
final class Store: ObservableObject {
    static let shared = Store()
    private let disk = UserDefaults.standard

    @Published var alarms: [SavedAlarm] { didSet { save(alarms, "alarms") } }
    @Published var damaged: Bool { didSet { disk.set(damaged, forKey: "damaged") } }       // saved alarms or medicines couldn't be read
    @Published var sharedHowTos: [HowTo] { didSet { save(sharedHowTos, "sharedHowTos") } }      // from the shared Reminders list
    @Published var howTos: [HowTo] { didSet { save(howTos, "howTos") } }
    @Published var medicines: [MedReminder] { didSet { save(medicines, "medicines") } }
    @Published var doseLog: [String: DoseRecord] { didSet { save(doseLog, "doseLog") } }     // by Dose.key
    @Published var recipes: [Recent] { didSet { save(recipes, "recipes") } }       // the ones she kept
    @Published var recents: [Recent] { didSet { save(recents, "recents") } }
    @Published var called: [Called] { didSet { save(called, "called") } }        // the last people she called, for the row of faces
    @Published var done: [Done] { didSet { save(done, "done") } }
    var uses: [String: FeatureUse] { didSet { save(uses, "uses") } }          // 常用: how much she uses each feature (names and counts only)
    var usual: [String] { didSet { save(usual, "usual") } }                   // 常用 as shown today: changes at most once a day
    var usualDay: Date { didSet { disk.set(usualDay, forKey: "usualDay") } }       // the last things he did for her; see Done.swift
    var seekDay: Date { didSet { disk.set(seekDay, forKey: "seekDay") } }         // the last day hidden 都都 turned up
    var seekDashNext: Bool { didSet { disk.set(seekDashNext, forKey: "seekDashNext") } }          // how he gets away next time
    @Published var missed: [Missed] { didSet { save(missed, "missed") } }
    @Published var aiUses: [AIUse] { didSet { save(aiUses, "aiUses") } }      // every time the AI was asked, newest first
    @Published var homeAddress: String { didSet { disk.set(homeAddress, forKey: "home") } }
    @Published var useClockApp: Bool { didSet { disk.set(useClockApp, forKey: "useClockApp") } }
    @Published var mandarin: Bool { didSet { disk.set(mandarin, forKey: "mandarin") } }      // otherwise Cantonese
    @Published var britishEnglish: Bool { didSet { disk.set(britishEnglish, forKey: "britishEnglish") } }
    @Published var voiceID: String { didSet { disk.set(voiceID, forKey: "voiceID") } }      // empty: the best one available
    @Published var quietSeconds: Double { didSet { disk.set(quietSeconds, forKey: "quietSeconds") } }          // how long a quiet means she is done
    @Published var tapToFinish: Bool { didSet { disk.set(tapToFinish, forKey: "tapToFinish2") } }          // new key: everyone starts on "stops by itself"
    @Published var closing: String { didSet { disk.set(closing, forKey: "closing") } }      // the word that ends her turn; see Listener
    @Published var smart: Bool { didSet { disk.set(smart, forKey: "smart") } }      // ask Google's free AI about sentences he didn't understand
    @Published var showEnglish: Bool { didSet { disk.set(showEnglish, forKey: "showEnglish") } }
    @Published var muted: Bool { didSet { disk.set(muted, forKey: "muted") } }            // he answers in writing only
    @Published var textSize: Int { didSet { disk.set(textSize, forKey: "textSetting") } }      // 0 normal, 1 large, 2 extra large
    @Published var celsius: Bool { didSet { disk.set(celsius, forKey: "celsius") } }      // otherwise Fahrenheit
    @Published var busServer: String { didSet { disk.set(busServer, forKey: "busServer") } }  // see server/worker.js
    @Published var busStop: String { didSet { disk.set(busStop, forKey: "busStop") } }        // 6-digit code on the sign
    @Published var cities: [City] { didSet { save(cities, "cities") } }
    @Published var places: [Place] { didSet { save(places, "places") } }
    @Published var appleMaps: Bool { didSet { disk.set(appleMaps, forKey: "appleMaps") } }      // otherwise Google Maps
    @Published var subway: String { didSet { disk.set(subway, forKey: "subway") } }           // the lines she takes, such as "7 E"
    @Published var useTransit: Bool { didSet { disk.set(useTransit, forKey: "transitTrips") } }   // off: the map the family chose
    @Published var sayTrips: Bool { didSet { disk.set(sayTrips, forKey: "sayTrips") } }   // he says bus and subway trips himself; needs the Transit key on the server
    @Published var setupDone: Bool { didSet { disk.set(setupDone, forKey: "setupDone") } }
    @Published var tourDone: Bool { didSet { disk.set(tourDone, forKey: "tourDone") } }       // the first-time guide has been through (or skipped)

    private init() {
        // What an app update can no longer read is kept aside, and the home screen says so.
        let lost = [Store.unreadable([SavedAlarm].self, "alarms"), Store.unreadable([MedReminder].self, "medicines"), Store.unreadable([String: DoseRecord].self, "doseLog")]
        damaged = lost.contains(true) || UserDefaults.standard.bool(forKey: "damaged")
        alarms = Store.load("alarms") ?? []
        howTos = Store.load("howTos") ?? []
        sharedHowTos = Store.load("sharedHowTos") ?? []
        medicines = Store.load("medicines") ?? []
        doseLog = Store.load("doseLog") ?? [:]
        called = Store.load("called") ?? []
        let opened: [Recent] = Store.load("recents") ?? []
        recents = opened.map { old in
            var fixed = old
            if old.title.contains("gas station") { fixed.title = "附近的加油站" }
            return fixed
        }
        done = Store.load("done") ?? []
        uses = Store.load("uses") ?? [:]
        usual = Store.load("usual") ?? []
        usualDay = UserDefaults.standard.object(forKey: "usualDay") as? Date ?? .distantPast
        seekDay = UserDefaults.standard.object(forKey: "seekDay") as? Date ?? .distantPast
        seekDashNext = UserDefaults.standard.bool(forKey: "seekDashNext")
        missed = Store.load("missed") ?? []
        aiUses = Store.load("aiUses") ?? []
        recipes = Store.load("recipes") ?? []
        cities = Store.load("cities") ?? []
        places = Store.load("places") ?? []
        appleMaps = UserDefaults.standard.bool(forKey: "appleMaps")
        subway = UserDefaults.standard.string(forKey: "subway") ?? ""
        homeAddress = UserDefaults.standard.string(forKey: "home") ?? ""
        useClockApp = UserDefaults.standard.bool(forKey: "useClockApp")
        mandarin = UserDefaults.standard.bool(forKey: "mandarin")
        britishEnglish = UserDefaults.standard.bool(forKey: "britishEnglish")
        voiceID = UserDefaults.standard.string(forKey: "voiceID") ?? ""
        quietSeconds = UserDefaults.standard.object(forKey: "quietSeconds") as? Double ?? 3
        tapToFinish = UserDefaults.standard.object(forKey: "tapToFinish2") as? Bool ?? false          // like Siri: a short quiet means she is done
        closing = UserDefaults.standard.string(forKey: "closing").map { $0.isEmpty ? "" : "thanks" } ?? "thanks"
        smart = UserDefaults.standard.bool(forKey: "smart")
        showEnglish = UserDefaults.standard.bool(forKey: "showEnglish")
        muted = UserDefaults.standard.bool(forKey: "muted")
        textSize = min(2, max(0, UserDefaults.standard.integer(forKey: "textSetting")))
        celsius = UserDefaults.standard.bool(forKey: "celsius")
        let savedServer = UserDefaults.standard.string(forKey: "busServer")
        busServer = savedServer.map { $0.hasPrefix(WorkerConfig.oldURL) ? WorkerConfig.url : $0 } ?? WorkerConfig.url
        busStop = UserDefaults.standard.string(forKey: "busStop") ?? ""
        useTransit = UserDefaults.standard.bool(forKey: "transitTrips")
        sayTrips = UserDefaults.standard.object(forKey: "sayTrips") as? Bool ?? true
        setupDone = UserDefaults.standard.bool(forKey: "setupDone")
        tourDone = UserDefaults.standard.bool(forKey: "tourDone")
    }

    var subwayLines: [String] { subway.uppercased().components(separatedBy: CharacterSet.alphanumerics.inverted).filter { !$0.isEmpty } }

    var busServerReady: Bool { !busServer.trimmingCharacters(in: .whitespaces).isEmpty }

    /// Both the server address and her stop are filled in.
    var busReady: Bool { !busServer.trimmingCharacters(in: .whitespaces).isEmpty && busStop.trimmingCharacters(in: .whitespaces).count == 6 }

    /// Every dose of one day, in order.
    func doses(on date: Date) -> [Dose] {
        let day = Calendar.current.startOfDay(for: date)
        let weekday = Calendar.current.component(.weekday, from: date) - 1
        var all: [Dose] = []
        for reminder in medicines where reminder.days.contains(weekday) {
            for minutes in reminder.times {
                let record = doseLog[Dose.key(reminder.id, minutes, day)]
                let dose = Dose(reminder: reminder, minutes: minutes, day: day, record: record)
                if record != nil || dose.due >= reminder.since { all.append(dose) }
            }
        }
        // Answers from before a time was changed or a reminder was deleted: still part of the record.
        let shown = Set(all.map { $0.id }), start = String(Dose.key(UUID(), 0, day).prefix(11))
        for (key, record) in doseLog where key.hasPrefix(start) && !shown.contains(key) {
            let parts = key.components(separatedBy: "|")
            guard parts.count == 3, let id = UUID(uuidString: parts[1]), let minutes = Int(parts[2]) else { continue }
            let past = MedReminder(id: id, meds: (record.took + record.skipped).map { Medicine(name: $0) }, times: [minutes])
            all.append(Dose(reminder: past, minutes: minutes, day: day, record: record))
        }
        return all.sorted { (a: Dose, b: Dose) -> Bool in a.minutes < b.minutes }
    }

    /// Saves a new or changed reminder. An answer she already gave today moves along with a changed time,
    /// and other doses whose time has passed aren't asked about, so a correction never makes her take it twice.
    func keep(_ changed: MedReminder) {
        var form = changed
        guard let row = medicines.firstIndex(where: { $0.id == form.id }) else { return medicines.append(form) }
        let old = medicines[row], today = Calendar.current.startOfDay(for: Date())
        if old.times != form.times || old.days != form.days {
            form.since = Date()
            if old.times.count == form.times.count {
                var log = doseLog
                for (before, after) in zip(old.times.sorted(), form.times.sorted()) where before != after {
                    log[Dose.key(form.id, before, today)] = nil
                }
                for (before, after) in zip(old.times.sorted(), form.times.sorted()) where before != after {
                    if let answer = doseLog[Dose.key(form.id, before, today)] { log[Dose.key(form.id, after, today)] = answer }
                }
                doseLog = log
            }
        }
        medicines[row] = form
    }

    /// Today's dose whose time has come and that still has no answer.
    var waitingDose: Dose? { doses(on: Date()).first { !$0.left.isEmpty && $0.due <= Date() } }

    /// Forget one-time alarms that have already rung.
    func dropPastAlarms() {
        let current = alarms.filter { $0.at == nil || $0.pausedLeft != nil || $0.at! > Date() }
        if current.count != alarms.count { alarms = current }
    }

    /// Newest first, without repeats.
    func remember(title: String, url: String) {
        let before = recents.first { $0.title == title }?.count ?? 0
        recents = Array(([Recent(title: title, url: url, count: before + 1)] + recents.filter { $0.title != title }).prefix(10))
        // "YouTube: 蒸水蛋" and "去 唐人街 (bus / subway)": the picture beside it already says which.
        noteDone(.opened, title.replacingOccurrences(of: "^(?:YouTube|Google): | \\([^)]*\\)$", with: "", options: .regularExpression), ref: url)
    }

    /// She started a call to somebody in her phone book: they come first next time.
    func keepCalled(_ name: String, _ phone: String) {
        guard !name.isEmpty, !phone.isEmpty else { return }
        let digits = phone.filter(\.isNumber)
        called = Array(([Called(name: name, phone: phone)] + called.filter { $0.phone.filter(\.isNumber) != digits }).prefix(10))
    }

    /// One address for each name.
    func keepPlace(_ name: String, _ address: String) {
        guard !name.isEmpty, !address.isEmpty else { return }
        if let index = places.firstIndex(where: { $0.name.localizedCaseInsensitiveCompare(name) == .orderedSame }) {
            places[index].address = address
        } else {
            places.append(Place(name: name, address: address))
        }
    }

    func keepPhone(_ name: String, _ phone: String) {
        guard !name.isEmpty, !phone.isEmpty else { return }
        if let index = places.firstIndex(where: { $0.name.localizedCaseInsensitiveCompare(name) == .orderedSame }) {
            places[index].phone = phone
        } else {
            places.append(Place(name: name, phone: phone))
        }
    }

    func keepRecipe(title: String, url: String) {
        recipes = Array(([Recent(title: title, url: url)] + recipes.filter { $0.url != url }).prefix(50))
        noteDone(.saved, title, ref: "saved " + url)
    }

    func rememberMissed(_ heard: String, otherLanguage: String, did: String? = nil) {
        missed = Array(([Missed(heard: heard, otherLanguage: otherLanguage, did: did)] + missed).prefix(100))
    }

    /// Nothing here is kept longer than 30 days.
    func dropOldHistory() {
        let limit = Date().addingTimeInterval(-30 * 24 * 3600)
        if recents.contains(where: { $0.date < limit }) { recents.removeAll { $0.date < limit } }
        if done.contains(where: { $0.date < limit }) { done.removeAll { $0.date < limit } }
        if missed.contains(where: { $0.date < limit }) { missed.removeAll { $0.date < limit } }
        if aiUses.contains(where: { $0.date < limit }) { aiUses.removeAll { $0.date < limit } }
        if doseLog.values.contains(where: { $0.at < limit }) { doseLog = doseLog.filter { $0.value.at >= limit } }
    }

    private func save<T: Encodable>(_ value: T, _ key: String) {
        if let data = try? JSONEncoder().encode(value) { disk.set(data, forKey: key) }
    }
    private static func unreadable<T: Decodable>(_ type: T.Type, _ key: String) -> Bool {
        let disk = UserDefaults.standard
        guard let data = disk.data(forKey: key), (try? JSONDecoder().decode(type, from: data)) == nil else { return false }
        disk.set(data, forKey: key + "-unreadable")
        disk.removeObject(forKey: key)
        disk.set(true, forKey: "damaged")
        return true
    }
    private static func load<T: Decodable>(_ key: String) -> T? {
        UserDefaults.standard.data(forKey: key).flatMap { try? JSONDecoder().decode(T.self, from: $0) }
    }
}
