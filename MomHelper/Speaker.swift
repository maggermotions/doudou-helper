import AVFoundation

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

    private var bestVoice: AVSpeechSynthesisVoice? {
        let voices = Speaker.voices(for: language)
        return voices.first { $0.identifier == chosenVoice } ?? voices.first ?? AVSpeechSynthesisVoice(language: language)
    }

    /// Set `whileListening` to speak without disturbing the open microphone.
    func say(_ text: String, whileListening: Bool = false, then done: @escaping () -> Void) {
        stop()
        if !whileListening { try? AudioSession.activate() }
        let line = AVSpeechUtterance(string: text)
        line.voice = bestVoice
        line.rate = 0.45          // a little slower than normal (0.5)
        current = line
        whenDone = done
        synth.speak(line)
    }

    func stop() {
        current = nil
        whenDone = nil
        if synth.isSpeaking { synth.stopSpeaking(at: .immediate) }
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
