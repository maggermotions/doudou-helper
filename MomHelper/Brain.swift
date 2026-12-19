import Foundation
import JavaScriptCore

struct ReplyButton: Identifiable {
    let id = UUID()
    let label: String
    let text: String
    let english: String
}

enum Action {
    case setAlarms([SavedAlarm], replacing: [UUID])
    case cancelAlarms([UUID])
    case addTask(title: String, due: Date?, hasTime: Bool)
    case finishTask(id: String)
    case open(URL, recent: String?)
}

struct Reply {
    var say: String       // out loud
    var show: String      // on screen
    var en: String
    var action: Action?
    var pending: [String: Any]?
    var buttons: [ReplyButton]
    var understood = true
}

extension String {
    /// What Mom reads.
    var simplified: String { applyingTransform(StringTransform("Hant-Hans"), reverse: false) ?? self }
    /// What brain.js expects, for text typed in simplified.
    var traditional: String { applyingTransform(StringTransform("Hans-Hant"), reverse: false) ?? self }
}

/// Runs brain.js, which works out what she meant. All the language rules live there.
@MainActor
final class Brain {
    private let js: JSContext

    init() {
        js = JSContext()
        js.exceptionHandler = { _, error in print("brain.js error:", error?.toString() ?? "unknown") }
        let toSimplified: @convention(block) (String) -> String = { $0.simplified }
        js.setObject(toSimplified, forKeyedSubscript: "toSimplified" as NSString)
        if let url = Bundle.main.url(forResource: "brain", withExtension: "js"),
           let source = try? String(contentsOf: url, encoding: .utf8) {
            js.evaluateScript(source)
        } else {
            print("brain.js is missing from the app. Check Build Phases > Copy Bundle Resources.")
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
            ReplyButton(label: $0["label"] as? String ?? "", text: $0["text"] as? String ?? "", english: $0["en"] as? String ?? "")
        }
        return Reply(
            say: root["say"] as? String ?? "",
            show: root["show"] as? String ?? root["say"] as? String ?? "",
            en: root["en"] as? String ?? "",
            action: (root["action"] as? [String: Any]).flatMap(Brain.action),
            pending: root["pending"] as? [String: Any],
            buttons: buttons,
            understood: !(root["lost"] as? Bool ?? false)
        )
    }

    private static func date(_ value: Any?) -> Date? {
        (value as? NSNumber).map { Date(timeIntervalSince1970: $0.doubleValue / 1000) }
    }

    private static func ids(_ value: Any?) -> [UUID] {
        (value as? [String] ?? []).compactMap { UUID(uuidString: $0) }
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
                    weekdays: (item["weekdays"] as? [NSNumber] ?? []).map { $0.intValue }
                )
            }
            return .setAlarms(alarms, replacing: ids(a["replace"]))
        case "cancelAlarms":
            return .cancelAlarms(ids(a["ids"]))
        case "addTask":
            return .addTask(title: a["title"] as? String ?? "", due: date(a["due"]), hasTime: a["hasTime"] as? Bool ?? false)
        case "finishTask":
            return .finishTask(id: a["id"] as? String ?? "")
        case "open":
            return (a["url"] as? String).flatMap { URL(string: $0) }.map { .open($0, recent: a["recent"] as? String) }
        default:
            return nil
        }
    }
}
