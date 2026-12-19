import AppIntents

// What a physical button runs. Assign "Talk" to the Action button or Back Tap:
// one press opens the app already listening.
struct TalkIntent: AppIntent {
    static let title: LocalizedStringResource = "Talk"
    static let description = IntentDescription("Opens the helper and starts listening.")
    static let openAppWhenRun: Bool = true

    @MainActor
    func perform() async throws -> some IntentResult {
        Assistant.shared.physicalButtonPressed()
        return .result()
    }
}

struct HelperShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: TalkIntent(),
            phrases: ["Talk to \(.applicationName)"],
            shortTitle: "Talk",
            systemImageName: "mic.fill"
        )
    }
}
