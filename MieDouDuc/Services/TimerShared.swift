import AlarmKit
import AppIntents
import Foundation

// Used by the app and by the countdown on the lock screen (TimerOnLockScreen), so this file belongs to both.

/// What travels with an alarm to the lock screen.
nonisolated struct HelperAlarmInfo: AlarmMetadata {
    var label: String?
}

/// The buttons on the lock screen are carried out by the app, which then brings its own list up to date.
enum TimerHook {
    @MainActor static var changed: (() -> Void)?
}

struct PauseTimerIntent: LiveActivityIntent {
    static let title: LocalizedStringResource = "Pause timer"
    static let isDiscoverable = false
    @Parameter(title: "Timer") var timer: String

    init() {}
    init(_ id: UUID) { timer = id.uuidString }

    @MainActor
    func perform() async throws -> some IntentResult {
        if let id = UUID(uuidString: timer) { try? AlarmManager.shared.pause(id: id) }
        TimerHook.changed?()
        return .result()
    }
}

struct ResumeTimerIntent: LiveActivityIntent {
    static let title: LocalizedStringResource = "Resume timer"
    static let isDiscoverable = false
    @Parameter(title: "Timer") var timer: String

    init() {}
    init(_ id: UUID) { timer = id.uuidString }

    @MainActor
    func perform() async throws -> some IntentResult {
        if let id = UUID(uuidString: timer) { try? AlarmManager.shared.resume(id: id) }
        TimerHook.changed?()
        return .result()
    }
}

struct CancelTimerIntent: LiveActivityIntent {
    static let title: LocalizedStringResource = "Cancel timer"
    static let isDiscoverable = false
    @Parameter(title: "Timer") var timer: String

    init() {}
    init(_ id: UUID) { timer = id.uuidString }

    @MainActor
    func perform() async throws -> some IntentResult {
        if let id = UUID(uuidString: timer) { try? AlarmManager.shared.cancel(id: id) }
        TimerHook.changed?()
        return .result()
    }
}
