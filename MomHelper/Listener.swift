import AVFoundation
import Speech

/// Cantonese or Mandarin speech to text. Listens only after a press.
/// All methods are called on the main thread, and all callbacks arrive there.
final class Listener {
    enum Mode {
        case tapToFinish   // she presses again when done; a reminder, then a safety stop, if she forgets
        case stopsByItself // a short quiet means done; used for quick answers like 啱 / 唔啱
    }
    enum Problem: Error { case noPermission, noRecognizer, noMicrophone }

    var onPartial: ((String) -> Void)?
    var onFinish: ((String) -> Void)?
    var onForgotten: (() -> Void)?      // she went quiet without pressing: remind her, then call reminderDone()

    private let quietMeansDone: TimeInterval = 2
    private let quietBeforeReminder: TimeInterval = 5
    private let quietAfterReminder: TimeInterval = 5
    private let waitForFirstWord: TimeInterval = 7
    private let waitForFirstWordTapping: TimeInterval = 10
    private let longest: TimeInterval = 60

    private let engine = AVAudioEngine()
    private var recognizer: SFSpeechRecognizer?
    private var mandarin: Bool?
    private let microphone = Feed()
    private var task: SFSpeechRecognitionTask?
    private var quiet: Timer?
    private var limit: Timer?
    private var mode = Mode.tapToFinish
    private var earlier = ""       // words from before a pause
    private var current = ""       // words since the last pause
    private var round = 0          // ignores late results from an earlier press or sentence piece
    private var running = false

    private var text: String { earlier + current }

    private func prepare(mandarin: Bool) {
        guard mandarin != self.mandarin else { return }
        self.mandarin = mandarin
        recognizer = SFSpeechRecognizer(locale: Listener.locale(mandarin: mandarin))
    }

    func start(_ mode: Mode, mandarin: Bool) throws {
        stopAudio()
        prepare(mandarin: mandarin)
        self.mode = mode
        earlier = ""
        current = ""

        guard SFSpeechRecognizer.authorizationStatus() == .authorized,
              AVAudioApplication.shared.recordPermission == .granted else { throw Problem.noPermission }
        guard let recognizer, recognizer.isAvailable else { throw Problem.noRecognizer }
        try AudioSession.activate()

        let input = engine.inputNode
        let format = input.outputFormat(forBus: 0)
        guard format.sampleRate > 0, format.channelCount > 0 else { throw Problem.noMicrophone }
        input.removeTap(onBus: 0)
        let microphone = self.microphone
        input.installTap(onBus: 0, bufferSize: 1024, format: format) { buffer, _ in microphone.append(buffer) }
        _ = microphone.takeRecording()      // forget the last one
        running = true
        recognize(with: recognizer)
        engine.prepare()
        try engine.start()

        wait(mode == .tapToFinish ? waitForFirstWordTapping : waitForFirstWord) { $0.finish() }
        limit = Timer.scheduledTimer(withTimeInterval: longest, repeats: false) { [weak self] _ in self?.finish() }
    }

    /// She pressed the button again, or the safety stop was reached: use what was heard so far.
    func finish() {
        guard running else { return }
        stopAudio()
        onFinish?(text)
    }

    func cancel() { stopAudio() }

    /// Plays the sound it just heard to the other language's recognizer. Used when the first one
    /// made no sense of it, because she may have switched between Cantonese and Mandarin.
    func hearAgain(mandarin: Bool) async -> String {
        let sound = microphone.takeRecording()
        guard !sound.isEmpty,
              let other = SFSpeechRecognizer(locale: Listener.locale(mandarin: mandarin)), other.isAvailable else { return "" }
        let request = SFSpeechAudioBufferRecognitionRequest()
        request.shouldReportPartialResults = false
        return await withCheckedContinuation { next in
            let answer = OneAnswer(next)
            let task = other.recognitionTask(with: request) { result, error in
                if let result, result.isFinal {
                    answer.give(result.bestTranscription.formattedString)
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
        request.contextualStrings = mandarin == true
            ? ["闹钟", "叫我起床", "提醒我吃药", "明天早上", "明天晚上", "记下", "怎么去", "坐车", "开车", "坐地铁", "回家", "改成", "取消", "对", "不对", "下一步", "再说一次", "都都"]
            : ["鬧鐘", "叫我起身", "提我食藥", "聽朝", "聽日", "聽晚", "朝早", "下晝", "夜晚", "記低", "點去", "搭車", "揸車", "搭地鐵", "搭巴士", "返屋企", "改做", "取消", "啱", "唔啱", "下一步", "再講", "都都"]
        microphone.request = request

        task = recognizer.recognitionTask(with: request) { [weak self] result, error in
            let heard = result?.bestTranscription.formattedString
            let endsPiece = result?.isFinal ?? false || result?.speechRecognitionMetadata != nil
            let isFinal = result?.isFinal ?? false
            let failed = error != nil
            DispatchQueue.main.async {
                guard let self, self.round == thisRound, self.running else { return }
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
            onPartial?(text)
            if mode == .tapToFinish {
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
        running = false
        round += 1
        quiet?.invalidate()
        limit?.invalidate()
        if engine.isRunning { engine.stop() }
        engine.inputNode.removeTap(onBus: 0)
        microphone.request?.endAudio()
        microphone.request = nil
        microphone.muted = false
        task?.cancel()
        task = nil
    }
}

/// Hands microphone sound to the recognizer. The sound arrives on an audio thread, hence the lock.
private final class Feed: @unchecked Sendable {
    private let lock = NSLock()
    private var _request: SFSpeechAudioBufferRecognitionRequest?
    private var _muted = false
    private var _recording: [AVAudioPCMBuffer] = []   // this press only, in memory, never saved

    var request: SFSpeechAudioBufferRecognitionRequest? {
        get { lock.withLock { _request } }
        set { lock.withLock { _request = newValue } }
    }
    var muted: Bool {
        get { lock.withLock { _muted } }
        set { lock.withLock { _muted = newValue } }
    }
    func append(_ buffer: AVAudioPCMBuffer) {
        lock.withLock {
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

enum AudioSession {
    static func activate() throws {
        let session = AVAudioSession.sharedInstance()
        try session.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker, .duckOthers])
        try session.setActive(true)
    }
    static func release() {
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    }
}
