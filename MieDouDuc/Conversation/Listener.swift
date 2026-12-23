import AVFoundation
import Speech
import SwiftUI

/// How loud she is right now, 0 to 1. Only the moving bars watch it, so the rest of the screen isn't redrawn.
@MainActor
final class MicLevel: ObservableObject {
    @Published private(set) var now: CGFloat = 0

    func hear(_ loud: CGFloat) { now = max(loud, now * 0.72) }      // up at once, down softly
    func quiet() { now = 0 }
}

/// Cantonese or Mandarin speech to text. Listens only after a press.
/// All methods are called on the main thread, and all callbacks arrive there.
final class Listener {
    enum Mode {
        case tapToFinish   // she presses again when done; a reminder, then a safety stop, if she forgets
        case stopsByItself // a short quiet means done; used for quick answers like 啱 / 唔啱
    }
    enum Tongue { case cantonese, mandarin, english }
    enum Problem: Error { case noPermission, noRecognizer, noMicrophone, cancelled }

    var onPartial: ((String) -> Void)?
    var onFinish: ((String) -> Void)?
    var onForgotten: (() -> Void)?      // she went quiet without pressing: remind her, then call reminderDone()

    var quietMeansDone: TimeInterval = 3          // set from Family settings each time she starts
    private let quietBeforeReminder: TimeInterval = 5
    private let quietAfterReminder: TimeInterval = 5
    private let waitForFirstWord: TimeInterval = 7
    private let waitForFirstWordTapping: TimeInterval = 10
    private let longest: TimeInterval = 30          // a TV talking in the room can keep it open: stop after 30 seconds anyway

    private let line = MicrophoneLine()
    private var recognizer: SFSpeechRecognizer?
    private var tongue: Tongue?
    private var microphone: Feed { line.feed }

    /// Gets the loudness of each bit of sound, on the audio thread.
    var onLoudness: (@Sendable (Float) -> Void)? {
        get { microphone.onLoudness }
        set { microphone.onLoudness = newValue }
    }
    private var task: SFSpeechRecognitionTask?
    private var quiet: Timer?
    private var limit: Timer?
    private var mode = Mode.tapToFinish
    private var earlier = ""       // words from before a pause
    private var current = ""       // words since the last pause
    private var round = 0          // ignores late results from an earlier press or sentence piece
    private var running = false
    private var press = 0          // notices if she left while the microphone was still opening

    var hints: [String] = []                     // what she is likely to say, such as names in her Contacts
    private(set) var guesses: [String] = []      // other ways the same sound could be written
    private var text: String { earlier + current }

    /// What she can say at the end instead of pressing: "done", "that's all", "doudou", or empty for none.
    var closing = ""

    /// "thank you", 謝謝 (xie xie), 多謝 (dor xie), 唔該 (mm goi), 係咁 (hei gum: that's it). Nothing else ends her turn.
    private static let closings: [String: String] = [
        "thanks": "(?:thank you|謝謝|谢谢|多謝|多谢|唔該|唔该|(?:就)?(?:係|系)咁)(?:[喇啦了呀啊])?"
    ]

    /// His name comes out as other doubled words that sound alike (刀刀, "knife knife"). Put it back, only where she would be calling him.
    static func withHisName(_ words: String) -> String {
        let alike = "(?:刀刀|叨叨|多多|到到|豆豆|兜兜|倒倒|道道|逗逗|斗斗)"
        return words
            .replacingOccurrences(of: "^((?:喂|hey)[ ，,]?)?(?:" + alike + "|d(?:o|ou|oh) ?d(?:o|ou|oh)(?![a-z]))(?!謝|谢|指教|少)", with: "$1都都", options: [.regularExpression, .caseInsensitive])
            .replacingOccurrences(of: "(多謝|多谢|謝謝|谢谢|唔該|唔该|你好|早晨|早唞|拜拜)[ ，,]?" + alike + "([。.!！]?)$", with: "$1都都$2", options: .regularExpression)
    }

    /// Her words without the closing word, or nil when she hasn't said it. It only counts at the very end, after something else.
    static func withoutClosing(_ words: String, _ closing: String) -> String? {
        guard let pattern = closings[closing] ?? (closing.isEmpty ? nil : closings["thanks"]),
              let end = words.range(of: "[\\s，。,.!！]*" + pattern + "[\\s，。,.!！]*$", options: [.regularExpression, .caseInsensitive]),
              end.lowerBound > words.startIndex else { return nil }
        return String(words[..<end.lowerBound])
    }

    private func prepare(_ tongue: Tongue) {
        guard tongue != self.tongue else { return }
        self.tongue = tongue
        let language = tongue == .english ? Locale(identifier: "en-US") : Listener.locale(mandarin: tongue == .mandarin)
        recognizer = SFSpeechRecognizer(locale: language)
    }

    /// Returns once the microphone is open. Opening it can take a moment, so the screen isn't kept waiting.
    @MainActor
    func start(_ mode: Mode, in tongue: Tongue) async throws {
        stopAudio()
        lastSound = []
        guesses = []
        prepare(tongue)
        self.mode = mode
        earlier = ""
        current = ""

        guard SFSpeechRecognizer.authorizationStatus() == .authorized,
              AVAudioApplication.shared.recordPermission == .granted else { throw Problem.noPermission }
        guard let recognizer, recognizer.isAvailable else { throw Problem.noRecognizer }
        let thisPress = press
        running = true
        recognize(with: recognizer)
        do {
            try await line.open()
        } catch {
            guard press == thisPress else { throw Problem.cancelled }
            stopAudio()
            throw error
        }
        guard press == thisPress, running else { throw Problem.cancelled }

        wait(mode == .tapToFinish ? waitForFirstWordTapping : waitForFirstWord) { $0.finish() }
        limit = Timer.scheduledTimer(withTimeInterval: longest, repeats: false) { [weak self] _ in self?.finish() }
    }

    /// She pressed the button again, or the safety stop was reached: use what was heard so far.
    func finish() {
        guard running else { return }
        stopAudio()
        onFinish?(Listener.withHisName(Listener.withoutClosing(text, closing) ?? text))
    }

    func cancel() { stopAudio() }

    /// Even a silent room has a little noise. None at all means something else has the microphone:
    /// a call, or the phone being mirrored or shared to a computer.
    var microphoneWasDead: Bool { microphone.loudest < 0.00003 }

    /// For the family: three seconds of listening, and what it shows.
    @MainActor
    func check(mandarin: Bool) async -> String {
        stopAudio()
        guard AVAudioApplication.shared.recordPermission == .granted else { return "✗ It's a setting: the Microphone is off. Open Settings > Apps > 咩都得 and turn it on." }
        guard SFSpeechRecognizer.authorizationStatus() == .authorized else { return "✗ It's a setting: Speech Recognition is off. Open Settings > Apps > 咩都得 and turn it on." }
        do {
            try await line.open()
        } catch {
            return "✗ The microphone wouldn't open. End any call or screen sharing, then try again. (\(error.localizedDescription))"
        }
        let source = AVAudioSession.sharedInstance().currentRoute.inputs.first?.portName ?? "unknown"
        try? await Task.sleep(for: .seconds(3))
        let loudest = microphone.loudest
        line.close()
        AudioSession.release()
        if loudest < 0.00003 { return "✗ No sound at all came in from \"\(source)\". Something else is using the microphone: a call, or this iPhone being mirrored or shared to a computer. Stop that and test again." }
        if loudest < 0.003 { return "△ Only very quiet sound from \"\(source)\". If earphones are connected, try without them, and check that nothing covers the microphone at the bottom of the phone." }
        guard let recognizer = SFSpeechRecognizer(locale: Listener.locale(mandarin: mandarin)), recognizer.isAvailable else { return "△ The microphone works (\(source)), but Apple's speech recognition isn't available right now. Check the internet." }
        return "✓ The microphone works (\(source)) and speech recognition is ready."
    }

    /// Plays the sound it just heard to the other language's recognizer. Used when the first one
    /// made no sense of it, because she may have switched between Cantonese and Mandarin.
    func hearAgain(mandarin: Bool) async -> String {
        await hearAgain(in: Listener.locale(mandarin: mandarin), expecting: [])
    }

    /// And in English, for medicine names and whole English sentences.
    func hearAgainInEnglish() async -> String {
        await hearAgain(in: Locale(identifier: "en-US"), expecting: ["DouDou"] + Listener.medicineNames + ["add meds", "San Francisco", "Guangzhou", "Flushing"])
    }

    private static let medicineNames = ["Vitamin D", "Vitamin C", "Vitamin B12", "multivitamin", "calcium", "fish oil", "Tylenol", "Advil", "aspirin", "Lipitor", "metformin", "amlodipine", "losartan"]
    private var lastSound: [AVAudioPCMBuffer] = []       // kept for the next try, until she speaks again

    private func hearAgain(in language: Locale, expecting words: [String]) async -> String {
        let fresh = microphone.takeRecording()
        if !fresh.isEmpty { lastSound = fresh }
        let sound = lastSound
        guard !sound.isEmpty, let other = SFSpeechRecognizer(locale: language), other.isAvailable else { return "" }
        let closing = self.closing
        let request = SFSpeechAudioBufferRecognitionRequest()
        request.shouldReportPartialResults = false
        request.contextualStrings = words
        return await withCheckedContinuation { next in
            let answer = OneAnswer(next)
            let task = other.recognitionTask(with: request) { result, error in
                if let result, result.isFinal {
                    let words = result.bestTranscription.formattedString
                    answer.give(Listener.withHisName(Listener.withoutClosing(words, closing) ?? words))
                } else if error != nil {
                    answer.give("")
                }
            }
            sound.forEach { request.append($0) }
            request.endAudio()
            DispatchQueue.main.asyncAfter(deadline: .now() + 8) {
                answer.give("")
                task.cancel()
            }
        }
    }

    private static func locale(mandarin: Bool) -> Locale {
        if mandarin { return Locale(identifier: "zh-CN") }
        let supported = SFSpeechRecognizer.supportedLocales().map { $0.identifier.replacingOccurrences(of: "_", with: "-") }
        return Locale(identifier: ["zh-HK", "yue-HK", "yue-CN"].first { supported.contains($0) } ?? "zh-HK")
    }

    /// The spoken reminder is over: listen again, and go ahead if she stays quiet.
    func reminderDone() {
        guard running else { return }
        microphone.muted = false
        wait(quietAfterReminder) { $0.finish() }
    }

    // MARK: Inside

    private func recognize(with recognizer: SFSpeechRecognizer) {
        round += 1
        let thisRound = round
        let request = SFSpeechAudioBufferRecognitionRequest()
        request.shouldReportPartialResults = true
        let mandarinWords = ["闹钟", "叫我起床", "提醒我吃药", "明天早上", "明天晚上", "记下", "怎么去", "坐车", "开车", "坐地铁", "回家", "改成", "取消", "对", "不对", "下一步", "再说一次", "说完了", "都都"] + Listener.medicineNames
        let cantoneseWords = ["鬧鐘", "叫我起身", "提我食藥", "聽朝", "聽日", "聽晚", "朝早", "下晝", "夜晚", "記低", "點去", "搭車", "揸車", "搭地鐵", "搭巴士", "返屋企", "改做", "取消", "啱", "唔啱", "下一步", "再講", "多謝", "謝謝", "係咁"] + Listener.medicineNames
        // His own name and the words the guide teaches come first, so the iPhone leans toward them (they were being heard as other words that sound the same).
        let names = tongue == .english ? ["DouDou", "Mie Dou Duc"] : (tongue == .mandarin ? ["都都", "咩都得", "教我怎么用都都", "找救兵", "谢谢"] : ["都都", "咩都得", "教我點用都都", "搵救兵", "唔該", "搞掂喇", "再講一次"])
        request.contextualStrings = Array((names + (tongue == .english ? [] : hints.prefix(56) + (tongue == .mandarin ? mandarinWords : cantoneseWords))).prefix(100))
        microphone.request = request

        task = recognizer.recognitionTask(with: request) { [weak self] result, error in
            let heard = result?.bestTranscription.formattedString
            let endsPiece = result?.isFinal ?? false || result?.speechRecognitionMetadata != nil
            let isFinal = result?.isFinal ?? false
            let failed = error != nil
            let others = (result?.transcriptions ?? []).dropFirst().prefix(5).map { $0.formattedString }
            DispatchQueue.main.async {
                guard let self, self.round == thisRound, self.running else { return }
                if !others.isEmpty && self.earlier.isEmpty { self.guesses = others.map { Listener.withHisName(Listener.withoutClosing($0, self.closing) ?? $0) } }
                if let heard, !heard.isEmpty { self.hear(heard, endsPiece: endsPiece) }
                if isFinal {
                    // A pause ended this piece. When she is the one who decides, keep listening.
                    if self.mode == .tapToFinish { self.recognize(with: recognizer) } else { self.finish() }
                } else if failed {
                    self.finish()
                }
            }
        }
    }

    private func hear(_ heard: String, endsPiece: Bool) {
        let before = text
        // After a pause, iOS may start over with only the new words, or may repeat the old ones.
        current = !earlier.isEmpty && heard.hasPrefix(earlier) ? String(heard.dropFirst(earlier.count)) : heard
        if text != before {
            onPartial?(Listener.withHisName(text))
            if Listener.withoutClosing(text, closing) != nil {
                wait(0.8) { $0.finish() }           // unless more words follow: "講完電話"
            } else if mode == .tapToFinish {
                wait(quietBeforeReminder) {
                    $0.microphone.muted = true      // so it doesn't hear DouDou's reminder
                    $0.onForgotten?()
                }
            } else {
                wait(quietMeansDone) { $0.finish() }
            }
        }
        if endsPiece {
            earlier = text
            current = ""
        }
    }

    private func wait(_ seconds: TimeInterval, then act: @escaping (Listener) -> Void) {
        quiet?.invalidate()
        quiet = Timer.scheduledTimer(withTimeInterval: seconds, repeats: false) { [weak self] _ in
            guard let self, self.running else { return }
            act(self)
        }
    }

    private func stopAudio() {
        let wasRunning = running
        running = false
        round += 1
        press += 1
        quiet?.invalidate()
        limit?.invalidate()
        if wasRunning { line.close() }
        microphone.request?.endAudio()
        microphone.request = nil
        microphone.muted = false
        task?.cancel()
        task = nil
    }
}

/// The microphone itself. Opening and closing it is slow, so both happen on the sound queue, in order.
private final class MicrophoneLine: @unchecked Sendable {
    let feed = Feed()
    private var engine = AVAudioEngine()      // touched only on AudioSession.queue
    private var tapped = false

    func open() async throws {
        try await withCheckedThrowingContinuation { (next: CheckedContinuation<Void, Error>) in
            AudioSession.queue.async {
                do {
                    try self.openNow()
                    next.resume()
                } catch {
                    self.closeNow()
                    next.resume(throwing: error)
                }
            }
        }
    }

    func close() {
        AudioSession.queue.async { self.closeNow() }
    }

    private func openNow() throws {
        closeNow()
        try AudioSession.activateNow()
        engine = AVAudioEngine()              // a fresh one each time: an old one can go deaf after a call, earphones or screen sharing
        let input = engine.inputNode
        let format = input.outputFormat(forBus: 0)
        guard format.sampleRate > 0, format.channelCount > 0 else { throw Listener.Problem.noMicrophone }
        _ = feed.takeRecording()      // forget the last one
        feed.loudest = 0
        let feed = self.feed
        input.installTap(onBus: 0, bufferSize: 1024, format: format) { buffer, _ in feed.append(buffer) }
        tapped = true
        engine.prepare()
        try engine.start()
    }

    private func closeNow() {
        if engine.isRunning { engine.stop() }
        if tapped { engine.inputNode.removeTap(onBus: 0) }
        tapped = false
    }
}

/// Hands microphone sound to the recognizer. The sound arrives on an audio thread, hence the lock.
private final class Feed: @unchecked Sendable {
    private let lock = NSLock()
    private var _request: SFSpeechAudioBufferRecognitionRequest?
    private var _muted = false
    private var _onLoudness: (@Sendable (Float) -> Void)?
    private var _loudest: Float = 0                   // of this press, as the microphone gave it
    private var _recording: [AVAudioPCMBuffer] = []   // this press only, in memory, never saved

    var request: SFSpeechAudioBufferRecognitionRequest? {
        get { lock.withLock { _request } }
        set { lock.withLock { _request = newValue } }
    }
    var muted: Bool {
        get { lock.withLock { _muted } }
        set { lock.withLock { _muted = newValue } }
    }
    var onLoudness: (@Sendable (Float) -> Void)? {
        get { lock.withLock { _onLoudness } }
        set { lock.withLock { _onLoudness = newValue } }
    }
    /// Takes the loudest moment since the last time, and starts over.
    var loudest: Float {
        get { lock.withLock { _loudest } }
        set { lock.withLock { _loudest = newValue } }
    }
    func append(_ buffer: AVAudioPCMBuffer) {
        let strength = buffer.strength
        if let tell = onLoudness { tell(muted ? 0 : AVAudioPCMBuffer.loudness(strength)) }
        lock.withLock {
            _loudest = max(_loudest, strength)
            guard !_muted else { return }
            _request?.append(buffer)
            if let copy = buffer.duplicate() { _recording.append(copy) }
        }
    }
    func takeRecording() -> [AVAudioPCMBuffer] {
        lock.withLock {
            defer { _recording = [] }
            return _recording
        }
    }
}

private extension AVAudioPCMBuffer {
    /// 0 for a quiet room, 1 for a clear voice near the phone.
    static func loudness(_ strength: Float) -> Float {
        let decibels = 20 * log10(max(strength, 0.00001))
        return min(1, max(0, (decibels + 52) / 30))
    }

    var strength: Float {
        guard let sound = floatChannelData?[0], frameLength > 0 else { return 0 }
        var sum: Float = 0
        for index in 0..<Int(frameLength) {
            let value = sound[index * stride]
            sum += value * value
        }
        return (sum / Float(frameLength)).squareRoot()
    }

    /// The audio system may reuse its buffers, so keep our own copy.
    func duplicate() -> AVAudioPCMBuffer? {
        guard let from = floatChannelData,
              let copy = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: frameLength),
              let to = copy.floatChannelData else { return nil }
        copy.frameLength = frameLength
        let channels = format.isInterleaved ? 1 : Int(format.channelCount)
        for channel in 0..<channels { to[channel].update(from: from[channel], count: Int(frameLength) * stride) }
        return copy
    }
}

/// Passes on the first answer and ignores any later ones.
private final class OneAnswer: @unchecked Sendable {
    private let lock = NSLock()
    private var next: CheckedContinuation<String, Never>?
    init(_ next: CheckedContinuation<String, Never>) { self.next = next }
    func give(_ text: String) {
        let waiting = lock.withLock { () -> CheckedContinuation<String, Never>? in
            defer { next = nil }
            return next
        }
        waiting?.resume(returning: text)
    }
}

/// Turning sound on and off can take a while, so it all happens on one queue, in order, away from the screen.
enum AudioSession {
    static let queue = DispatchQueue(label: "momhelper.sound", qos: .userInitiated)

    /// Call this on the queue above.
    static func activateNow() throws {
        let session = AVAudioSession.sharedInstance()
        if session.category != .playAndRecord {
            try session.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker, .duckOthers])
        }
        try session.setActive(true)
    }
    static func release() {
        queue.async { try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation) }
    }
}
