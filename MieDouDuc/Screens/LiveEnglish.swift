import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// Her own words in English, translated on the iPhone by Apple. Shows nothing if that isn't available.
/// The first use asks to download the languages. It needs a real iPhone, not the simulator.
struct LiveEnglish: View {
    let chinese: String
    @State private var english = ""
    @State private var languages: TranslationSession.Configuration? = .init(
        source: Locale.Language(identifier: "zh-Hans"), target: Locale.Language(identifier: "en"))

    var body: some View {
        Text(english)
            .sized(D.Text.body)
            .foregroundStyle(Color.ink.opacity(0.8))
            .translationTask(languages) { session in
                if let result = try? await session.translate(chinese.replacingOccurrences(of: "都都", with: "DouDou")) { english = result.targetText }
            }
    }
}

/// Does Translator's jobs. It shows nothing itself.
struct TranslationWorker: View {
    @ObservedObject var translator: Translator

    var body: some View {
        if let job = translator.job { OneTranslation(job: job, translator: translator).id(job.id) }
    }
}

struct OneTranslation: View {
    let job: Translator.Job
    let translator: Translator
    @State private var languages: TranslationSession.Configuration?

    var body: some View {
        Color.clear
            .frame(width: 1, height: 1)
            .accessibilityHidden(true)
            .onAppear {
                let english = Locale.Language(identifier: "en"), chinese = Locale.Language(identifier: "zh-Hans")
                languages = .init(source: job.toEnglish ? chinese : english, target: job.toEnglish ? english : chinese)
            }
            .translationTask(languages) { session in
                var asks: [TranslationSession.Request] = []
                for (index, text) in job.texts.enumerated() { asks.append(TranslationSession.Request(sourceText: text, clientIdentifier: String(index))) }
                var found = [String](repeating: "", count: job.texts.count)
                do {
                    let answers = try await session.translations(from: asks)
                    for answer in answers {
                        if let index = Int(answer.clientIdentifier ?? ""), found.indices.contains(index) { found[index] = answer.targetText }
                    }
                    await translator.give(found, for: job.id)
                } catch {
                    print("Translation failed:", error)
                    await translator.give(nil, for: job.id)
                }
            }
    }
}
