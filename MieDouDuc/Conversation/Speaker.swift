import AVFoundation

/// One voice the family can pick, in plain text for the settings screen.
struct VoiceChoice: Identifiable, Sendable {
    let id: String
    let name: String
}

/// Reads replies aloud in Cantonese or Mandarin.
final class Speaker: NSObject, AVSpeechSynthesizerDelegate {
    private let synth = AVSpeechSynthesizer()
    private var current: AVSpeechUtterance?
    private var whenDone: (() -> Void)?

    override init() {
        super.init()
        synth.delegate = self
    }

    /// "zh-HK" for Cantonese, "zh-CN" for Mandarin.
    var language = "zh-HK"

    /// The voice the family picked. Empty means the most natural one on this iPhone.
    var chosenVoice = ""

    /// Voices on this iPhone for one language, most natural first. Better ones can be downloaded in
    /// Settings > Accessibility; they show up here afterwards.
    static func voices(for language: String) -> [AVSpeechSynthesisVoice] {
        AVSpeechSynthesisVoice.speechVoices()
            .filter { $0.language == language && !$0.voiceTraits.contains(.isNoveltyVoice) }
            .sorted { $0.quality.rawValue > $1.quality.rawValue }
    }

    /// The same list for the settings screen. Looking voices up can be slow, so it happens in the background.
    static func choices(for language: String) async -> [VoiceChoice] {
        await Task.detached(priority: .userInitiated) {
            Speaker.voices(for: language).map { voice in
                let quality = voice.quality == .premium ? " (Premium)" : voice.quality == .enhanced ? " (Enhanced)" : ""
                return VoiceChoice(id: voice.identifier, name: voice.name + quality)
            }
        }.value
    }

    private var turn = 0                                                   // ignores a sentence that was stopped before it began
    private var lastPick: (key: String, voice: AVSpeechSynthesisVoice?)?   // so he doesn't look it up every time

    /// Set `whileListening` to speak without disturbing the open microphone.
    /// Sound is switched on and the voice looked up in the background, so the screen isn't kept waiting.
    func say(_ text: String, whileListening: Bool = false, inEnglish: Bool = false, then done: @escaping () -> Void) {
        stop()
        let line = AVSpeechUtterance(string: text)
        line.rate = 0.45          // a little slower than the iPhone's normal 0.5
        current = line
        whenDone = done
        let thisTurn = turn, language = inEnglish ? "en-US" : self.language, chosen = inEnglish ? "" : chosenVoice, key = language + chosen
        let known = lastPick?.key == key
        AudioSession.queue.async {
            if !whileListening { try? AudioSession.activateNow() }
            var best: String?
            if !known {
                let voices = Speaker.voices(for: language)
                best = (voices.first { $0.identifier == chosen } ?? voices.first)?.identifier
            }
            let found = best
            DispatchQueue.main.async {
                guard self.turn == thisTurn, let line = self.current else { return }
                if !known {
                    let voice = found.flatMap { AVSpeechSynthesisVoice(identifier: $0) } ?? AVSpeechSynthesisVoice(language: language)
                    self.lastPick = (key, voice)
                }
                line.voice = self.lastPick?.voice
                self.synth.speak(line)
            }
        }
    }

    func stop() {
        turn += 1
        current = nil
        whenDone = nil
        if synth.isSpeaking { synth.stopSpeaking(at: .immediate) }
    }

    /// A phone call or Siri cut him off: the same as finished, or he would wait forever.
    func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didCancel utterance: AVSpeechUtterance) {
        speechSynthesizer(synthesizer, didFinish: utterance)
    }

    func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        DispatchQueue.main.async {
            guard utterance === self.current else { return }
            let done = self.whenDone
            self.current = nil
            self.whenDone = nil
            done?()
        }
    }
}
