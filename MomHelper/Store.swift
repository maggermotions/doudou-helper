import Foundation

struct SavedAlarm: Codable, Identifiable {
    var id = UUID()
    var label = ""
    var at: Date?             // one-time alarm
    var hour = 0              // repeating alarm
    var minute = 0
    var weekdays: [Int] = []  // 0 = Sunday
}

struct HowTo: Codable, Identifiable {
    var id = UUID()
    var title = ""
    var keywords = ""         // separated by spaces or commas
    var steps = ""            // one step per line

    var stepList: [String] {
        steps.split(separator: "\n").map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
    }
    var keywordList: [String] {
        keywords.components(separatedBy: CharacterSet(charactersIn: " ,,、")).filter { !$0.isEmpty }
    }
}

/// A place or search she opened, so she can do it again.
struct Recent: Codable, Identifiable {
    var id = UUID()
    var title: String
    var url: String
    var date = Date()
}

/// Something she said that DouDou could not make sense of.
struct Missed: Codable, Identifiable {
    var id = UUID()
    var heard: String
    var otherLanguage = ""     // what the second try, in the other language, heard
    var date = Date()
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
    @Published var howTos: [HowTo] { didSet { save(howTos, "howTos") } }
    @Published var recents: [Recent] { didSet { save(recents, "recents") } }
    @Published var missed: [Missed] { didSet { save(missed, "missed") } }
    @Published var homeAddress: String { didSet { disk.set(homeAddress, forKey: "home") } }
    @Published var useClockApp: Bool { didSet { disk.set(useClockApp, forKey: "useClockApp") } }
    @Published var mandarin: Bool { didSet { disk.set(mandarin, forKey: "mandarin") } }      // otherwise Cantonese
    @Published var britishEnglish: Bool { didSet { disk.set(britishEnglish, forKey: "britishEnglish") } }
    @Published var voiceID: String { didSet { disk.set(voiceID, forKey: "voiceID") } }      // empty: the best one available
    @Published var tapToFinish: Bool { didSet { disk.set(tapToFinish, forKey: "tapToFinish") } }
    @Published var showEnglish: Bool { didSet { disk.set(showEnglish, forKey: "showEnglish") } }
    @Published var setupDone: Bool { didSet { disk.set(setupDone, forKey: "setupDone") } }

    private init() {
        alarms = Store.load("alarms") ?? []
        howTos = Store.load("howTos") ?? []
        recents = Store.load("recents") ?? []
        missed = Store.load("missed") ?? []
        homeAddress = UserDefaults.standard.string(forKey: "home") ?? ""
        useClockApp = UserDefaults.standard.bool(forKey: "useClockApp")
        mandarin = UserDefaults.standard.bool(forKey: "mandarin")
        britishEnglish = UserDefaults.standard.bool(forKey: "britishEnglish")
        voiceID = UserDefaults.standard.string(forKey: "voiceID") ?? ""
        tapToFinish = UserDefaults.standard.object(forKey: "tapToFinish") as? Bool ?? true
        showEnglish = UserDefaults.standard.bool(forKey: "showEnglish")
        setupDone = UserDefaults.standard.bool(forKey: "setupDone")
    }

    /// Forget one-time alarms that have already rung.
    func dropPastAlarms() {
        let current = alarms.filter { $0.at == nil || $0.at! > Date() }
        if current.count != alarms.count { alarms = current }
    }

    /// Newest first, without repeats.
    func remember(title: String, url: String) {
        recents = Array(([Recent(title: title, url: url)] + recents.filter { $0.title != title }).prefix(10))
    }

    func rememberMissed(_ heard: String, otherLanguage: String) {
        missed = Array(([Missed(heard: heard, otherLanguage: otherLanguage)] + missed).prefix(100))
    }

    /// Nothing here is kept longer than 30 days.
    func dropOldHistory() {
        let limit = Date().addingTimeInterval(-30 * 24 * 3600)
        if recents.contains(where: { $0.date < limit }) { recents.removeAll { $0.date < limit } }
        if missed.contains(where: { $0.date < limit }) { missed.removeAll { $0.date < limit } }
    }

    private func save<T: Encodable>(_ value: T, _ key: String) {
        if let data = try? JSONEncoder().encode(value) { disk.set(data, forKey: key) }
    }
    private static func load<T: Decodable>(_ key: String) -> T? {
        UserDefaults.standard.data(forKey: key).flatMap { try? JSONDecoder().decode(T.self, from: $0) }
    }
}
