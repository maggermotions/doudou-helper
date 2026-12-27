import Foundation
import JavaScriptCore

struct ReplyButton: Identifiable {
    let id = UUID()
    let label: String
    let text: String
    let english: String
    var note = ""          // under a name: the street, how far
    var card = ""          // "person" or "place"
    var row = false        // one of the recent people, shown side by side, name only
    var soft = false       // jade words and a ›, no box: see others
}

/// One day of the lunar calendar, as it's printed in a square.
struct MoonDay: Identifiable {
    let id: Int              // day of the month
    let moon: String         // 初八, or the month's name on its first day
    let feast: String        // 冬至, 中秋: shown instead, in red
    let whole: String        // 农历十一月初八
    let english: String
    let luck: DayLuck
}

/// What the almanac says a day is good and bad for. Worked out in rules-52-almanac.js.
struct DayLuck {
    var good: [String] = []  // "move", "wed"
    var goodWords = ""       // 搬家、结婚
    var badWords = ""
    var goodEnglish = ""
    var badEnglish = ""
    var clash = ""           // 马: people born in that year leave big things for another day
    var clashEnglish = ""
    var term = ""            // 冬至：一家人吃饭、吃汤圆
    var termEnglish = ""
}

struct MoonMonth {
    let year: Int
    let month: Int
    let lead: Int            // empty squares before the first, Sunday first
    let days: [MoonDay]
    var want = ""            // the good days she asked for
    var chosen: Int?         // the day she asked about
}

enum Action {
    case setAlarms([SavedAlarm], replacing: [UUID])
    case cancelAlarms([UUID])
    case skipAlarms([UUID], on: Date)     // quiet on that one day
    case sayAgain                         // his last answer once more
    case abilities                        // everything he can do
    case timerPicker                      // she sets the length herself
    case calculator                       // big keys, inside the app
    case torch(Bool)
    case phoneTool(PhoneTool)             // magnifier, QR codes, photos
    case wifi
    case tour                             // the first-time guide, again
    case assistEnd                        // she has the help she needed: the AI's extra help ends
    case assist                           // she is lost or he got it wrong: the AI reads the last lines for her next few turns
    case message(phone: String, name: String, body: String, location: Bool)
    case alarmPicker(String, String?)     // she sets the time herself; what she said so far, and the alarm she is changing
    case flightPicker(FlightPlan, more: Bool)     // the plane ticket card, with what she said
    case flightGo(tickets: Bool)                    // yes to what the card says; tickets: she asked for the flights by name
    case pauseTimers([UUID])
    case resumeTimers([UUID])
    case addTask(title: String, due: Date?, hasTime: Bool, repeats: TaskRepeat, foreign: Bool)     // foreign: the title is in English
    case scheduleTask(due: Date, repeats: TaskRepeat)     // when to remind her of the thing just written down
    case finishTask(id: String)
    case renameTask(String)               // he misheard the thing just written down
    case contacts                         // ask to see Contacts, then try the same words again
    case saveRecipe(dish: String)         // empty: the one she looked at last
    case keepPlace(name: String, address: String)       // "mom" lives here: he knows it from now on
    case newContact(name: String, phone: String)                     // the iPhone's own New Contact screen, filled in; she presses Done
    case pickContact(name: String, mode: String?, call: Bool)       // she chooses somebody in the iPhone's own Contacts
    case moon(year: Int, month: Int, day: Int?, want: String)      // the lunar calendar, at that month
    case recipes                          // the ones she kept
    case findPlaces(String)               // look around her, then try the same words again
    case hear                             // the other person speaks first
    case deleteTask(id: String)
    case deleteTasks(ids: [String])
    case openClock
    case camera(album: Bool)
    case textSize(Int)                    // +1 bigger, -1 smaller
    case sayInEnglish(String, once: Bool)
    case time(place: String)              // a place the rules don't know
    case medicine(open: String, draft: MedReminder?)      // list, log, edit or took
    case open(URL, recent: String?)
    case weather(WeatherQuestion)
    case steps(day: Int)                  // from the Health app: 0 today, 1 yesterday, -1 the week
    case shopping(dish: String, items: [String])
    case saveShopping
    case subway([String], when: String)   // when: "" now, "tomorrow", "weekend", "tonight"
    case money(amount: Double, from: String, to: String)
    case rates                            // the four default rates, as a table
    case amount(Double)                   // US dollars for the table already on screen
    case taskTime                         // pick a date and time for the thing just written down
    case goAhead                          // open the trip he warned her about
    case city(add: Bool, WeatherQuestion)
    case bus(line: String, near: Bool, after: Bool, other: Bool)            // empty line: whichever comes first; near: around her, not her own stop
    case guide(String)                    // 做法: open this photo guide (its id)
    case guides                           // 做法: Goo Goo's list of photo guides
}

struct WeatherQuestion {
    var place = ""            // as she said it; empty means here
    var placeEn = ""
    var lat: Double?
    var lon: Double?
    var day = 0               // 0 = today
    var umbrella = false      // she asked whether to bring one
}

/// One line of the hour-by-hour list.
struct HourRow: Identifiable {
    let id = UUID()
    let time: String
    let timeEn: String
    let word: String
    let wordEn: String
    let temp: String
    let icon: String
    let wet: Bool
}

struct WeatherAnswer {
    var say: String
    var show: String
    var en: String
    var icon: String
    var buttons: [ReplyButton]
    var hours: [HourRow] = []
    var pose = ""
    var falling = ""      // rain, snow or nothing
}

/// Every kind of question he can be waiting on, as the rules (Rules/*.js) name it in `pending: { kind: '...' }`.
/// tests/pending.js reads the rules and fails if a kind is used there that is missing from this list, so add new ones here.
/// The photo-page kinds label, menu and text are not pending kinds and are left out on purpose.
/// Kinds: address again alarmTime ampm city confirm delete dest done editTime fill flight guess mode near
/// pick recipe say shopping steps subway task taskRepeat taskWhen timer unwell web where who youtube
enum PendingKind: String {
    case aiHelp, address, again, alarmTime, ampm, city, confirm, delete, dest, done, editTime, fill, flight, guess, mode, near
    case pick, recipe, say, shopping, steps, subway, task, taskRepeat, taskWhen, timer, unwell, web, where_ = "where", who, youtube
}

/// A typed view over the pending dictionary. The dictionary stays the storage (it goes to and from the rules as JSON);
/// this only reads it safely. An unknown kind reads as nil, exactly as the old `as? String` comparisons did.
struct Pending {
    let raw: [String: Any]
    init?(_ raw: [String: Any]?) {
        guard let raw else { return nil }
        self.raw = raw
    }
    var kind: PendingKind? { (raw["kind"] as? String).flatMap(PendingKind.init(rawValue:)) }
    func string(_ key: String) -> String? { raw[key] as? String }
    func int(_ key: String) -> Int? { (raw[key] as? NSNumber)?.intValue ?? raw[key] as? Int }
    func bool(_ key: String) -> Bool? { raw[key] as? Bool }
}

struct Reply {
    var say: String       // out loud
    var show: String      // on screen
    var en: String
    var action: Action?
    var pending: [String: Any]?
    var buttons: [ReplyButton]
    var understood = true
    var topic: [String: Any]?       // what this answer was about, kept for a follow-up
    var forgetTopic = false
    var list = false      // show her to-do list
    var pose = ""         // which picture of him goes with it
    var unsure = false    // a search that still holds most of her sentence
    var kind = ""         // what kind of thing he did ("weather", "open:youtube"…), only for counting 常用
}

/// One line of a label, menu or sign she took a picture of.
struct PhotoItem: Identifiable {
    let id = UUID()
    let en: String
    var zh: String
    let price: String
    var note: String
    let head: Bool          // a heading on a menu, such as Desserts, or a product's name above its list
    var name = ""           // an ingredient without what is in its brackets: the part to translate
    var about = ""          // what it is, in one line (built-in list); empty for everyday or unknown things
    var aboutEnglish = ""
    var watch = ""          // worth a second look: 红色40号色素
}

struct PhotoPage {
    enum Kind { case label, menu, text }
    let kind: Kind
    var items: [PhotoItem]
    let contains: [String]      // what it says people may be allergic to
    let mayContain: [String]
    var containsEnglish: [String] = []
    var mayContainEnglish: [String] = []
    var nutrition: [NutritionRow] = []
    var words = LabelWords()      // the short summary of a label
    var lists = 0                 // how many ingredient lists are in the picture
    var tooMuch = false           // so much plain text that he asks which part she wants
    // What she has pressed on the page
    var tab = 0
    var open: UUID?
    var showAll = false
}

/// One line of a nutrition label, as printed.
struct NutritionRow: Identifiable {
    let id = UUID()
    let zh: String
    let english: String
    let value: String         // "10.2 克"
    let spoken: String        // "添加糖，10.2 克，占一天的 20%", read when she taps the row
    let flag: Bool            // worth a second look
    let good: Bool            // high in something good
}

struct LabelWords {
    var show = ""             // written Chinese
    var say = ""              // Cantonese
    var english = ""
}

/// One change on the subway right now.
struct SubwayAlert: Identifiable {
    let id = UUID()
    let line: String
    let kind: String          // 有些站不停
    let english: String       // the MTA's own words
    var chinese = ""
}

/// One thing to buy for a dish. On until she says it's already at home.
struct ShopItem: Identifiable {
    let id = UUID()
    let name: String
    var buy = true
}

/// One thing said across two languages.
struct Interpreted {
    let hers: Bool              // false: what the other person said
    let english: String
    let chinese: String
}

extension String {
    /// What Mom reads.
    var simplified: String { applyingTransform(StringTransform("Hant-Hans"), reverse: false) ?? self }
    /// English letters and no Chinese at all.
    var isEnglish: Bool {
        range(of: "[A-Za-z]{2}", options: .regularExpression) != nil && range(of: "\\p{Han}", options: .regularExpression) == nil
    }
    /// What the rules expect, for text typed in simplified.
    var traditional: String { applyingTransform(StringTransform("Hans-Hant"), reverse: false) ?? self }
}

/// Runs the files in Rules, which work out what she meant. All the language rules live there.
@MainActor
final class Brain {
    private let js: JSContext

    init() {
        js = JSContext()
        js.exceptionHandler = { _, error in print("Rules error:", error?.toString() ?? "unknown") }
        let toSimplified: @convention(block) (String) -> String = { $0.simplified }
        js.setObject(toSimplified, forKeyedSubscript: "toSimplified" as NSString)
        // The rules are in several files, rules-10-words.js to rules-99-decide.js. They load one after another, by name.
        let files = (Bundle.main.urls(forResourcesWithExtension: "js", subdirectory: nil) ?? [])
            .filter { $0.lastPathComponent.hasPrefix("rules-") }
            .sorted { $0.lastPathComponent < $1.lastPathComponent }
        if files.isEmpty { print("The rules are missing from the app. Check Build Phases > Copy Bundle Resources.") }
        for file in files {
            if let source = try? String(contentsOf: file, encoding: .utf8) { js.evaluateScript(source, withSourceURL: file) }
        }
    }

    func think(_ text: String, context: [String: Any]) -> Reply {
        guard let data = try? JSONSerialization.data(withJSONObject: context),
              let json = String(data: data, encoding: .utf8),
              let out = js.objectForKeyedSubscript("thinkJSON")?.call(withArguments: [text, json])?.toString(),
              let root = (try? JSONSerialization.jsonObject(with: Data(out.utf8))) as? [String: Any]
        else {
            return Reply(say: spoken("唔好意思，出咗問題。再試多次。", "不好意思，出了問題。請再試一次。"), show: "不好意思，出了问题。请再试一次。", en: "The brain failed. See the Xcode console.", action: nil, pending: nil, buttons: [])
        }
        let buttons = (root["buttons"] as? [[String: Any]] ?? []).map {
            ReplyButton(label: $0["label"] as? String ?? "", text: $0["text"] as? String ?? "", english: $0["en"] as? String ?? "", note: $0["note"] as? String ?? "", card: $0["card"] as? String ?? "", row: $0["row"] as? Bool ?? false, soft: $0["soft"] as? Bool ?? false)
        }
        var reply = Reply(
            say: root["say"] as? String ?? "",
            show: root["show"] as? String ?? root["say"] as? String ?? "",
            en: root["en"] as? String ?? "",
            action: (root["action"] as? [String: Any]).flatMap(Brain.action),
            pending: root["pending"] as? [String: Any],
            buttons: buttons,
            understood: !(root["lost"] as? Bool ?? false),
            list: root["list"] as? Bool ?? false,
            pose: root["pose"] as? String ?? "",
            unsure: root["unsure"] as? Bool ?? false,
            kind: Brain.kind(root["action"] as? [String: Any], list: root["list"] as? Bool ?? false)
        )
        reply.topic = root["topic"] as? [String: Any]
        reply.forgetTopic = root["topic"] is NSNull
        return reply
    }

    /// The feature behind a reply, in a word: no words of hers, just which feature.
    static func kind(_ a: [String: Any]?, list: Bool) -> String {
        if list { return "list" }
        guard let a, let type = a["type"] as? String else { return "" }
        if type == "flightPicker" { return "open:flights" }
        guard type == "open", let url = (a["url"] as? String)?.lowercased() else { return type }
        if url.hasPrefix("tel") || url.hasPrefix("facetime") { return "open:call" }
        if url.hasPrefix("sms") { return "open:sms" }
        if url.contains("youtube") { return "open:youtube" }
        if url.contains("flights") { return "open:flights" }
        if url.contains("maps") || url.contains("uber") || url.contains("transit") { return "open:maps" }
        if url.contains("google") { return "open:google" }
        return "open"
    }

    /// Turns the numbers from the weather service into his words.
    func weather(_ facts: [String: Any]) -> WeatherAnswer? { words("weatherJSON", facts) }

    struct Filled {
        var save = false
        var heard = true          // false: nothing in it sounded like a medicine, a time or a note
        var draft: MedReminder
        var say = ""
        var show = ""
        var en = ""
    }

    /// She talks while the medicine form is open: the sentence fills in or corrects the form.
    func fillMedicine(_ text: String, _ draft: MedReminder) -> Filled {
        let facts: [String: Any] = [
            "text": text, "mandarin": Store.shared.mandarin, "now": Date().timeIntervalSince1970 * 1000,
            "draft": ["meds": draft.meds.map { ["name": $0.name, "notes": $0.notes, "other": $0.other] as [String: Any] }, "times": draft.times, "days": draft.days] as [String: Any]
        ]
        guard let data = try? JSONSerialization.data(withJSONObject: facts),
              let json = String(data: data, encoding: .utf8),
              let out = js.objectForKeyedSubscript("fillMedJSON")?.call(withArguments: [json])?.toString(),
              let root = (try? JSONSerialization.jsonObject(with: Data(out.utf8))) as? [String: Any] else { return Filled(draft: draft) }
        if root["save"] as? Bool == true { return Filled(save: true, draft: draft) }
        return Filled(
            heard: root["heard"] as? Bool ?? true,
            draft: (root["draft"] as? [String: Any]).map { Brain.reminder($0, keeping: draft) } ?? draft,
            say: root["say"] as? String ?? "", show: root["show"] as? String ?? "", en: root["en"] as? String ?? ""
        )
    }

    private static func medicine(_ d: [String: Any], keeping id: UUID) -> Medicine {
        Medicine(id: id, name: (d["name"] as? String ?? "").simplified, notes: d["notes"] as? [String] ?? [], other: d["other"] as? String ?? "")
    }

    private static func reminder(_ d: [String: Any], keeping old: MedReminder?) -> MedReminder {
        var new = old ?? MedReminder()
        // The same place in the form is the same medicine, so correcting its name doesn't forget that she took it.
        let before = new.meds
        new.meds = (d["meds"] as? [[String: Any]] ?? []).enumerated().map { index, item in
            medicine(item, keeping: before.indices.contains(index) ? before[index].id : UUID())
        }
        if new.meds.isEmpty { new.meds = [Medicine()] }
        new.times = (d["times"] as? [NSNumber] ?? []).map { $0.intValue }
        if new.times.isEmpty { new.times = [480] }
        new.days = (d["days"] as? [NSNumber] ?? []).map { $0.intValue }
        return new
    }

    /// One month of the lunar calendar.
    func moonMonth(_ year: Int, _ month: Int) -> MoonMonth? {
        guard let out = js.objectForKeyedSubscript("moonMonthJSON")?.call(withArguments: [year, month])?.toString(),
              let root = (try? JSONSerialization.jsonObject(with: Data(out.utf8))) as? [String: Any],
              let rows = root["days"] as? [[String: Any]] else { return nil }
        let days = rows.map { row -> MoonDay in
            let luck = row["luck"] as? [String: Any] ?? [:]
            func words(_ key: String) -> String { (luck[key] as? String ?? "").simplified }
            return MoonDay(id: (row["day"] as? NSNumber)?.intValue ?? 0, moon: (row["moon"] as? String ?? "").simplified, feast: (row["feast"] as? String ?? "").simplified,
                    whole: (row["whole"] as? String ?? "").simplified, english: row["en"] as? String ?? "",
                    luck: DayLuck(good: luck["good"] as? [String] ?? [], goodWords: words("goodWords"), badWords: words("badWords"),
                                  goodEnglish: words("goodEn"), badEnglish: words("badEn"), clash: words("clash"),
                                  clashEnglish: words("clashEn"), term: words("term"), termEnglish: words("termEn")))
        }
        return MoonMonth(year: year, month: month, lead: (root["lead"] as? NSNumber)?.intValue ?? 0, days: days)
    }

    /// "20分钟", for a timer on her list.
    func length(_ seconds: Double) -> String {
        let words = js.objectForKeyedSubscript("lengthWords")?.call(withArguments: [Int(seconds)])?.toArray()?.first as? String ?? ""
        return written(words)
    }

    /// The lunar day of each of the coming days, for reminders on the 1st and 15th.
    func lunarDays(_ count: Int) -> [(day: Date, lunar: Int)] {
        let clock = Calendar.current, start = clock.startOfDay(for: Date()), now = clock.dateComponents([.year, .month, .day], from: start)
        guard let out = js.objectForKeyedSubscript("lunarDaysJSON")?.call(withArguments: [now.year ?? 2026, now.month ?? 1, now.day ?? 1, count])?.toString(),
              let list = (try? JSONSerialization.jsonObject(with: Data(out.utf8))) as? [NSNumber] else { return [] }
        return list.enumerated().compactMap { index, lunar in clock.date(byAdding: .day, value: index, to: start).map { (day: $0, lunar: lunar.intValue) } }
    }

    /// 做法: every number and unit of `original` is still in `translated` (the medicine rule, for every guide). False if unsure.
    func numbersKept(_ original: String, _ translated: String) -> Bool {
        guard let out = js.objectForKeyedSubscript("numbersKeptJSON")?.call(withArguments: [original, translated])?.toString(),
              let found = (try? JSONSerialization.jsonObject(with: Data(out.utf8))) as? [String: Any] else { return false }
        return found["ok"] as? Bool ?? false
    }

    /// Her Cantonese wording as standard written Chinese, for an alarm's name.
    func written(_ text: String) -> String {
        (js.objectForKeyedSubscript("toMandarin")?.call(withArguments: [text])?.toString() ?? text).simplified
    }

    /// Sorts the words the iPhone read in a picture: a food label, a menu or anything else.
    func photo(_ lines: [PhotoLine]) -> PhotoPage? {
        let rows = lines.map { ["t": $0.text, "x": $0.x, "y": $0.y, "w": $0.w, "h": $0.h] as [String: Any] }
        guard let data = try? JSONSerialization.data(withJSONObject: ["lines": rows]),
              let json = String(data: data, encoding: .utf8),
              let out = js.objectForKeyedSubscript("photoJSON")?.call(withArguments: [json])?.toString(),
              let root = (try? JSONSerialization.jsonObject(with: Data(out.utf8))) as? [String: Any] else { return nil }
        let kind = root["kind"] as? String ?? ""
        var items: [PhotoItem] = []
        for row in root["items"] as? [[String: Any]] ?? [] {
            items.append(PhotoItem(en: row["en"] as? String ?? "", zh: row["zh"] as? String ?? "", price: row["price"] as? String ?? "",
                                   note: row["note"] as? String ?? "", head: row["head"] as? Bool ?? false,
                                   name: row["name"] as? String ?? "", about: row["about"] as? String ?? "",
                                   aboutEnglish: row["aboutEn"] as? String ?? "", watch: row["watch"] as? String ?? ""))
        }
        var page = PhotoPage(kind: kind == "label" ? .label : kind == "menu" ? .menu : .text, items: items,
                             contains: root["contains"] as? [String] ?? [], mayContain: root["may"] as? [String] ?? [])
        page.containsEnglish = root["containsEn"] as? [String] ?? []
        page.mayContainEnglish = root["mayEn"] as? [String] ?? []
        page.lists = root["lists"] as? Int ?? 0
        page.tooMuch = root["tooMuch"] as? Bool ?? false
        for row in root["nutrition"] as? [[String: Any]] ?? [] {
            page.nutrition.append(NutritionRow(zh: row["zh"] as? String ?? "", english: row["en"] as? String ?? "", value: row["value"] as? String ?? "", spoken: row["spoken"] as? String ?? "",
                                               flag: row["flag"] as? Bool ?? false, good: row["good"] as? Bool ?? false))
        }
        let words = root["words"] as? [String: Any] ?? [:]
        page.words = LabelWords(show: words["show"] as? String ?? "", say: words["say"] as? String ?? "", english: words["en"] as? String ?? "")
        return page
    }

    /// Her Cantonese as standard written Chinese, which is what Apple's translation understands.
    func plain(_ text: String) -> String {
        (js.objectForKeyedSubscript("plainChinese")?.call(withArguments: [text.traditional])?.toString() ?? text).simplified
    }

    /// And for the time somewhere else.
    func time(_ facts: [String: Any]) -> WeatherAnswer? { words("timeJSON", facts) }

    /// Today's exchange rate in his words.
    func money(_ facts: [String: Any]) -> WeatherAnswer? { words("moneyJSON", facts) }

    /// The same for her bus.
    func bus(_ facts: [String: Any]) -> WeatherAnswer? { words("busJSON", facts) }

    /// The next question about her plane trip, and Google Flights' link once all is chosen.
    func flight(_ plan: FlightPlan) -> FlightAnswer? {
        var facts = plan.facts
        facts["now"] = Date().timeIntervalSince1970 * 1000
        guard let data = try? JSONSerialization.data(withJSONObject: facts), let json = String(data: data, encoding: .utf8),
              let out = js.objectForKeyedSubscript("flightStateJSON")?.call(withArguments: [json])?.toString() else { return nil }
        return try? JSONDecoder().decode(FlightAnswer.self, from: Data(out.utf8))
    }

    /// The cities that have the letters she typed.
    func flightCities(_ words: String) -> [FlightCity] {
        let out = js.objectForKeyedSubscript("flightFindJSON")?.call(withArguments: [words.traditional])?.toString() ?? ""
        return (try? JSONDecoder().decode([FlightCity].self, from: Data(out.utf8))) ?? []
    }

    /// The MTA's alerts for her lines, in his words.
    func subway(_ feed: String, lines: [String], when: String = "") -> (words: WeatherAnswer, alerts: [SubwayAlert], serious: Bool)? {
        let facts: [String: Any] = ["lines": lines, "when": when, "now": Date().timeIntervalSince1970 * 1000, "mandarin": Store.shared.mandarin]
        guard let data = try? JSONSerialization.data(withJSONObject: facts), let json = String(data: data, encoding: .utf8),
              let out = js.objectForKeyedSubscript("subwayJSON")?.call(withArguments: [feed, json])?.toString(),
              let root = (try? JSONSerialization.jsonObject(with: Data(out.utf8))) as? [String: Any],
              let say = root["say"] as? String else { return nil }
        let alerts = (root["alerts"] as? [[String: Any]] ?? []).map { row in
            SubwayAlert(line: row["line"] as? String ?? "", kind: (row["kind"] as? String ?? "").simplified, english: row["text"] as? String ?? "")
        }
        let words = WeatherAnswer(say: say, show: root["show"] as? String ?? say, en: root["en"] as? String ?? "", icon: "tram.fill", buttons: [])
        return (words, alerts, root["serious"] as? Bool ?? false)
    }

    /// The easiest of the ways Transit found, in steps. Nil if none of them is of use.
    func trip(_ facts: [String: Any]) -> (words: WeatherAnswer, steps: [TripStep])? {
        guard let answer = words("tripJSON", facts), let data = try? JSONSerialization.data(withJSONObject: facts), let json = String(data: data, encoding: .utf8),
              let out = js.objectForKeyedSubscript("tripJSON")?.call(withArguments: [json])?.toString(),
              let root = (try? JSONSerialization.jsonObject(with: Data(out.utf8))) as? [String: Any] else { return nil }
        let steps = (root["steps"] as? [[String: Any]] ?? []).enumerated().map { index, row -> TripStep in
            func text(_ key: String) -> String { row[key] as? String ?? "" }
            return TripStep(id: index, say: text("say"), show: text("show"), english: text("en"), icon: text("icon"), line: text("line"), color: text("color"), time: text("time"),
                            lat: (row["lat"] as? NSNumber)?.doubleValue, lon: (row["lon"] as? NSNumber)?.doubleValue)
        }
        return steps.isEmpty ? nil : (answer, steps)
    }

    /// And for the stops around her.
    func nearBuses(_ facts: [String: Any]) -> WeatherAnswer? { words("nearBusJSON", facts) }

    private func words(_ function: String, _ facts: [String: Any]) -> WeatherAnswer? {
        guard let data = try? JSONSerialization.data(withJSONObject: facts),
              let json = String(data: data, encoding: .utf8),
              let out = js.objectForKeyedSubscript(function)?.call(withArguments: [json])?.toString(),
              let root = (try? JSONSerialization.jsonObject(with: Data(out.utf8))) as? [String: Any],
              let say = root["say"] as? String else { return nil }
        let buttons = (root["buttons"] as? [[String: Any]] ?? []).map {
            ReplyButton(label: $0["label"] as? String ?? "", text: $0["text"] as? String ?? "", english: $0["en"] as? String ?? "")
        }
        func text(_ row: [String: Any], _ key: String) -> String { row[key] as? String ?? "" }
        let hours = (root["hours"] as? [[String: Any]] ?? []).map { row in
            HourRow(time: text(row, "time"), timeEn: text(row, "timeEn"), word: text(row, "word"), wordEn: text(row, "wordEn"),
                    temp: text(row, "temp"), icon: text(row, "icon"), wet: row["wet"] as? Bool ?? false)
        }
        return WeatherAnswer(say: say, show: root["show"] as? String ?? say, en: root["en"] as? String ?? "",
                             icon: root["icon"] as? String ?? "cloud.sun.fill", buttons: buttons, hours: hours,
                             pose: root["pose"] as? String ?? "", falling: root["falling"] as? String ?? "")
    }

    private static func date(_ value: Any?) -> Date? {
        (value as? NSNumber).map { Date(timeIntervalSince1970: $0.doubleValue / 1000) }
    }

    private static func ids(_ value: Any?) -> [UUID] {
        (value as? [String] ?? []).compactMap { UUID(uuidString: $0) }
    }

    private static func repeats(_ a: [String: Any]) -> TaskRepeat {
        TaskRepeat(every: a["every"] as? String ?? "", days: (a["days"] as? [NSNumber] ?? []).map { $0.intValue })
    }

    private static func action(_ a: [String: Any]) -> Action? {
        switch a["type"] as? String {
        case "setAlarms":
            let alarms = (a["alarms"] as? [[String: Any]] ?? []).map { item in
                SavedAlarm(
                    label: item["label"] as? String ?? "",
                    at: date(item["at"]),
                    hour: (item["hour"] as? NSNumber)?.intValue ?? 0,
                    minute: (item["minute"] as? NSNumber)?.intValue ?? 0,
                    weekdays: (item["weekdays"] as? [NSNumber] ?? []).map { $0.intValue },
                    timer: (item["timer"] as? NSNumber)?.doubleValue
                )
            }
            return .setAlarms(alarms, replacing: ids(a["replace"]))
        case "cancelAlarms":
            return .cancelAlarms(ids(a["ids"]))
        case "skipAlarms":
            return date(a["day"]).map { .skipAlarms(ids(a["ids"]), on: $0) }
        case "repeat":
            return .sayAgain
        case "abilities":
            return .abilities
        case "timerPicker":
            return .timerPicker
        case "calculator":
            return .calculator
        case "torch":
            return .torch((a["on"] as? Bool) ?? true)
        case "magnifier":
            return .phoneTool(.magnifier)
        case "qr":
            return .phoneTool(.qr)
        case "photos":
            return .phoneTool(.photos)
        case "wifi":
            return .wifi
        case "tour":
            return .tour
        case "assist":
            return .assist
        case "assistEnd":
            return .assistEnd
        case "message":
            return .message(phone: a["phone"] as? String ?? "", name: a["name"] as? String ?? "", body: a["body"] as? String ?? "", location: (a["location"] as? Bool) ?? false)
        case "alarmPicker":
            return .alarmPicker(a["text"] as? String ?? "", a["replace"] as? String)
        case "flightPicker":
            var plan = FlightPlan()
            plan.to = a["to"] as? String ?? ""
            plan.depart = a["depart"] as? String ?? ""
            plan.back = a["back"] as? String ?? ""
            plan.month = a["ym"] as? String ?? ""
            plan.oneWay = a["oneWay"] as? Bool
            plan.people = (a["people"] as? NSNumber)?.intValue
            plan.price = (a["price"] as? NSNumber)?.intValue
            plan.sort = a["sort"] as? String ?? ""
            plan.anywhere = a["anywhere"] as? Bool ?? false
            plan.region = a["region"] as? String ?? ""
            return .flightPicker(plan, more: a["more"] as? Bool ?? false)
        case "flightGo":
            return .flightGo(tickets: a["tickets"] as? Bool ?? false)
        case "pauseTimers":
            return .pauseTimers(ids(a["ids"]))
        case "resumeTimers":
            return .resumeTimers(ids(a["ids"]))
        case "addTask":
            return .addTask(title: a["title"] as? String ?? "", due: date(a["due"]), hasTime: a["hasTime"] as? Bool ?? false, repeats: repeats(a), foreign: a["foreign"] as? Bool ?? false)
        case "scheduleTask":
            return date(a["due"]).map { .scheduleTask(due: $0, repeats: repeats(a)) }
        case "time":
            return .time(place: a["place"] as? String ?? "")
        case "textSize":
            return .textSize((a["by"] as? NSNumber)?.intValue ?? 1)
        case "camera":
            return .camera(album: a["album"] as? Bool ?? false)
        case "say":
            return .sayInEnglish(a["text"] as? String ?? "", once: a["once"] as? Bool ?? false)
        case "openClock":
            return .openClock
        case "med":
            return .medicine(open: a["open"] as? String ?? "list", draft: (a["draft"] as? [String: Any]).map { Brain.reminder($0, keeping: nil) })
        case "renameTask":
            return .renameTask(a["title"] as? String ?? "")
        case "hear":
            return .hear
        case "saveRecipe":
            return .saveRecipe(dish: a["dish"] as? String ?? "")
        case "keepPlace":
            return .keepPlace(name: a["name"] as? String ?? "", address: a["address"] as? String ?? "")
        case "newContact":
            return .newContact(name: a["name"] as? String ?? "", phone: a["phone"] as? String ?? "")
        case "pickContact":
            return .pickContact(name: a["name"] as? String ?? "", mode: a["mode"] as? String, call: a["call"] as? Bool ?? false)
        case "moon":
            return .moon(year: (a["year"] as? NSNumber)?.intValue ?? 2026, month: (a["month"] as? NSNumber)?.intValue ?? 1, day: (a["day"] as? NSNumber)?.intValue, want: a["want"] as? String ?? "")
        case "recipes":
            return .recipes
        case "places":
            return .findPlaces(a["words"] as? String ?? "")
        case "contacts":
            return .contacts
        case "deleteTasks":
            return .deleteTasks(ids: a["ids"] as? [String] ?? [])
        case "deleteTask":
            return .deleteTask(id: a["id"] as? String ?? "")
        case "finishTask":
            return .finishTask(id: a["id"] as? String ?? "")
        case "open":
            return (a["url"] as? String).flatMap { URL(string: $0) }.map { .open($0, recent: a["recent"] as? String) }
        case "bus":
            return .bus(line: a["line"] as? String ?? "", near: a["near"] as? Bool ?? false, after: a["after"] as? Bool ?? false, other: a["other"] as? Bool ?? false)
        case "shopping":
            return .shopping(dish: a["dish"] as? String ?? "", items: a["items"] as? [String] ?? [])
        case "saveShopping":
            return .saveShopping
        case "guide":
            return .guide(a["id"] as? String ?? "")
        case "guides":
            return .guides
        case "subway":
            return .subway(a["lines"] as? [String] ?? [], when: a["when"] as? String ?? "")
        case "rates":
            return .rates
        case "amount":
            return .amount((a["amount"] as? NSNumber)?.doubleValue ?? 1)
        case "money":
            return .money(amount: (a["amount"] as? NSNumber)?.doubleValue ?? 1, from: a["from"] as? String ?? "USD", to: a["to"] as? String ?? "CNY")
        case "taskTime":
            return .taskTime
        case "goAhead":
            return .goAhead
        case "city":
            return .city(add: a["add"] as? Bool ?? true, WeatherQuestion(place: a["place"] as? String ?? "", placeEn: a["placeEn"] as? String ?? "",
                                                                         lat: (a["lat"] as? NSNumber)?.doubleValue, lon: (a["lon"] as? NSNumber)?.doubleValue))
        case "steps":
            return .steps(day: (a["day"] as? NSNumber)?.intValue ?? 0)
        case "weather":
            return .weather(WeatherQuestion(
                place: a["place"] as? String ?? "",
                placeEn: a["placeEn"] as? String ?? "",
                lat: (a["lat"] as? NSNumber)?.doubleValue,
                lon: (a["lon"] as? NSNumber)?.doubleValue,
                day: (a["day"] as? NSNumber)?.intValue ?? 0,
                umbrella: a["asked"] as? Bool ?? false
            ))
        default:
            return nil
        }
    }
}
