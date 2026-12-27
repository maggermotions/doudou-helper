import SwiftUI
import Translation
import UIKit
import UserNotifications
import WebKit

/// Asks Apple's translation, on the iPhone, for a few lines at a time. SwiftUI only hands it to a view, so
/// TranslationWorker in HomeView does the job and reports back here.
@MainActor
final class Translator: ObservableObject {
    struct Job: Identifiable {
        let id = UUID()
        let texts: [String]
        let toEnglish: Bool
    }
    @Published private(set) var job: Job?
    private var next: CheckedContinuation<[String]?, Never>?
    private var current: UUID?

    /// nil when it couldn't: no languages downloaded yet, it took too long, or she pressed Back.
    /// `mayDownload: false` never shows Apple's download question; it just gives up at once.
    func translate(_ texts: [String], toEnglish: Bool, patience: Double = 90, mayDownload: Bool = true) async -> [String]? {
        if !mayDownload && current != nil { return nil }          // a background job never cuts off what she is waiting for
        cancel()
        guard !texts.isEmpty else { return [] }
        let new = Job(texts: texts, toEnglish: toEnglish)
        return await withCheckedContinuation { next in
            self.next = next
            current = new.id
            Task {
                if await Translator.installed(toEnglish: toEnglish) {
                    // The languages are here, so this takes a second or two. Anything longer means it's stuck.
                    Task {
                        try? await Task.sleep(for: .seconds(min(patience, max(12, Double(texts.count) * 0.6))))
                        give(nil, for: new.id)
                    }
                    let found = await Translator.direct(texts, toEnglish: toEnglish)
                    give(found, for: new.id)
                } else if mayDownload {
                    guard current == new.id else { return }
                    job = new              // Apple asks the family to allow the download
                    try? await Task.sleep(for: .seconds(patience))
                    give(nil, for: new.id)
                } else {
                    give(nil, for: new.id)
                }
            }
        }
    }

    nonisolated private static func languages(_ toEnglish: Bool) -> (from: Locale.Language, to: Locale.Language) {
        let english = Locale.Language(identifier: "en"), chinese = Locale.Language(identifier: "zh-Hans")
        return toEnglish ? (chinese, english) : (english, chinese)
    }

    nonisolated private static func installed(toEnglish: Bool) async -> Bool {
        let pair = languages(toEnglish)
        return await LanguageAvailability().status(from: pair.from, to: pair.to) == .installed
    }

    /// English to Chinese at once, for the live camera. nil when the languages aren't on the phone.
    /// Tried even when iOS says they aren't installed, because that answer isn't always right.
    nonisolated static func now(_ texts: [String]) async -> [String]? {
        await direct(texts, toEnglish: false)
    }

    /// Straight to Apple's translator, without a view.
    nonisolated private static func direct(_ texts: [String], toEnglish: Bool) async -> [String]? {
        let pair = languages(toEnglish)
        let session = TranslationSession(installedSource: pair.from, target: pair.to)
        var asks: [TranslationSession.Request] = []
        for (index, text) in texts.enumerated() { asks.append(TranslationSession.Request(sourceText: text, clientIdentifier: String(index))) }
        do {
            let answers = try await session.translations(from: asks)
            var found = [String](repeating: "", count: texts.count)
            for answer in answers {
                if let index = Int(answer.clientIdentifier ?? ""), found.indices.contains(index) { found[index] = answer.targetText }
            }
            return found
        } catch {
            print("Translation failed:", error)
            return nil
        }
    }

    func give(_ answer: [String]?, for id: UUID) {
        guard current == id else { return }
        let waiting = next
        next = nil
        current = nil
        job = nil
        waiting?.resume(returning: answer)
    }

    func cancel() {
        if let current { give(nil, for: current) }
    }
}
