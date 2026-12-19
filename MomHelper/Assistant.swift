import SwiftUI
import UIKit

/// Runs one conversation: listen, think, do, speak, and listen again if it asked a question.
@MainActor
final class Assistant: ObservableObject {
    static let shared = Assistant()

    enum Phase { case idle, listening, thinking, speaking }

    @Published private(set) var phase: Phase = .idle
    @Published private(set) var needsTap = true     // must she press again to finish?
    @Published private(set) var reminding = false   // DouDou is asking whether she's finished
    @Published private(set) var heard = ""
    @Published private(set) var say = ""            // on screen
    @Published private(set) var english = ""
    @Published private(set) var buttons: [ReplyButton] = []

    let actions = Actions()
    private let store = Store.shared
    private let brain = Brain()
    private let listener = Listener()
    private let speaker = Speaker()
    private var pending: [String: Any]?
    private var pendingSince = Date()
    private var listenWhenOpen = false
    private var askedByApp = false
    private var clockDoneWords: String?
    private var voice = ""                          // the same reply, the way he says it

    private init() {
        listener.onPartial = { [weak self] text in
            MainActor.assumeIsolated {
                self?.heard = text
                self?.reminding = false
            }
        }
        listener.onFinish = { [weak self] text in
            MainActor.assumeIsolated { self?.finishedListening(text) }
        }
        listener.onForgotten = { [weak self] in
            MainActor.assumeIsolated { self?.remindHerToTap() }
        }
    }

    // MARK: The button

    func bigButton() {
        switch phase {
        case .listening: listener.finish()
        case .thinking: break
        case .idle, .speaking: listen()
        }
    }

    /// Called by the Action button, Back Tap or the momhelper://talk link.
    /// Works like the button on screen: press to start, press again to finish.
    func physicalButtonPressed() {
        if UIApplication.shared.applicationState == .active { bigButton() } else { listenWhenOpen = true }
    }

    func appBecameActive() {
        store.dropPastAlarms()
        store.dropOldHistory()
        if listenWhenOpen {
            listenWhenOpen = false
            bigButton()
        }
    }

    func appLeft() {
        listener.cancel()
        speaker.stop()
        if phase != .thinking { phase = .idle }
        if pending == nil {            // nothing left to answer: start from the home screen next time
            heard = ""
            show("", en: "")
        }
        AudioSession.release()
    }

    func opened(_ url: URL) {
        switch url.host {
        case "talk": physicalButtonPressed()
        case "clock-ok": speak(clockDoneWords ?? spoken("較好喇。", "設好了。"))
        case "clock-failed": tell("鬧鐘未較到。叫屋企人幫手睇下設定。", "鬧鐘沒有設好。請家人幫忙看一下設定。", en: "Clock alarm not set. Check the \"Mom Alarm\" shortcut."); speak(voice)
        default: break
        }
    }

    // MARK: Listening

    private func listen(answering: Bool = false) {
        speaker.stop()
        askedByApp = answering
        heard = ""
        reminding = false
        // Quick answers finish by themselves, so saying 啱 doesn't need another press.
        let quick = ["confirm", "ampm", "mode", "pick", "done"].contains(pending?["kind"] as? String ?? "")
        needsTap = store.tapToFinish && !(answering && quick)
        do {
            try listener.start(needsTap ? .tapToFinish : .stopsByItself, mandarin: store.mandarin)
            phase = .listening
            UIImpactFeedbackGenerator(style: .heavy).impactOccurred()
        } catch {
            listener.cancel()
            phase = .idle
            tell("我而家聽唔到。叫屋企人幫手睇下設定。", "我現在聽不到。請家人幫忙看一下設定。", en: "Cannot listen: \(error). Check permissions and the internet connection.")
            speak(voice)
        }
    }

    private func remindHerToTap() {
        reminding = true
        UINotificationFeedbackGenerator().notificationOccurred(.warning)
        useHisVoice()
        speaker.say(spoken("講完未呀？講完就撳一下。", "說完了嗎？說完就按一下。"), whileListening: true) { [weak self] in
            MainActor.assumeIsolated { self?.listener.reminderDone() }
        }
    }

    private func finishedListening(_ text: String) {
        reminding = false
        speaker.stop()
        phase = .thinking
        Task {
            var words = text
            if words.isEmpty { words = await listener.hearAgain(mandarin: !store.mandarin) }
            if !words.isEmpty {
                heard = words
                await respond(to: words, spoken: true)
                return
            }
            phase = .idle
            // If the app asked and she said nothing, leave the question and its buttons on screen.
            if askedByApp { AudioSession.release() } else { speak(spoken("我聽唔到，再撳個掣講多次。", "我沒聽到，請再按一下按鈕說一次。")) }
        }
    }

    // MARK: Doing

    /// A button or a typed sentence. `shown` is what appears in her bubble, if the wording differs.
    func run(_ text: String, shown: String? = nil) {
        listener.cancel()
        speaker.stop()
        heard = shown ?? text
        phase = .thinking
        Task { await respond(to: text) }
    }

    private func respond(to text: String, spoken: Bool = false) async {
        store.dropPastAlarms()
        if Date().timeIntervalSince(pendingSince) > 180, pending?["kind"] as? String != "steps" { pending = nil }
        let now = await context()
        var reply = brain.think(forBrain(text, mandarin: store.mandarin), context: now)
        if spoken && !reply.understood {
            // Perhaps she switched language: try the same sound in the other one.
            let again = await listener.hearAgain(mandarin: !store.mandarin)
            let second = brain.think(forBrain(again, mandarin: !store.mandarin), context: now)
            if !again.isEmpty && second.understood {
                heard = again
                reply = second
            } else {
                store.rememberMissed(text, otherLanguage: again)
            }
        }
        pending = reply.pending
        pendingSince = Date()
        show(reply.show, en: reply.en, buttons: reply.buttons)
        voice = reply.say

        do {
            switch reply.action {
            case .setAlarms(let alarms, replacing: let old)?:
                if let url = actions.clockAppURL(for: alarms, replacing: old) {
                    clockDoneWords = reply.say
                    await openApp(url)
                    phase = .idle
                    return                    // speaks when Shortcuts hands control back
                }
                try await actions.setAlarms(alarms, replacing: old)
            case .cancelAlarms(let ids)?:
                actions.cancelAlarms(ids)
            case .addTask(title: let title, due: let due, hasTime: let hasTime)?:
                try await actions.addTask(title: title, due: due, hasTime: hasTime)
            case .finishTask(id: let id)?:
                try actions.finishTask(id: id)
            case .open(let url, recent: let title)?:
                if let title { store.remember(title: title, url: url.absoluteString) }
                speak(reply.say) { Task { await self.openApp(url) } }
                return
            case nil:
                break
            }
        } catch {
            pending = nil
            tell("做唔到，冇改到任何嘢。叫屋企人幫手睇下設定。", "做不到，什麼都沒有改。請家人幫忙看一下設定。", en: "Failed: \(error). Check permissions in Settings.")
        }

        let isSteps = reply.pending?["kind"] as? String == "steps"
        speak(voice) {
            // It asked her something, so listen for the answer without another press.
            if self.pending != nil && !isSteps { self.listen(answering: true) } else { AudioSession.release() }
        }
    }

    /// Apple writes Mandarin in simplified characters; the brain reads traditional.
    private func forBrain(_ text: String, mandarin: Bool) -> String { mandarin ? text.traditional : text }

    private func openApp(_ url: URL) async {
        let ok = await UIApplication.shared.open(url)
        if !ok { speak(spoken("開唔到。叫屋企人幫手睇下。", "打不開。請家人幫忙看一下。")) }
    }

    private func show(_ words: String, en: String, buttons new: [ReplyButton] = []) {
        say = words
        english = en
        buttons = new
    }

    /// A message of the app's own: written Chinese on screen, her language out loud.
    private func tell(_ cantonese: String, _ mandarin: String, en: String) {
        show(mandarin, en: en)
        voice = spoken(cantonese, mandarin)
    }

    private func useHisVoice() {
        speaker.language = store.mandarin ? "zh-CN" : "zh-HK"
        speaker.chosenVoice = store.voiceID
    }

    /// For trying out voices in Family settings.
    func sayHello() {
        listener.cancel()
        speak(spoken("你好呀，我係都都。今日想叫我做咩呀？", "你好，我是都都。今天想讓我做什麼呢？"))
    }

    private func speak(_ words: String, then next: (@MainActor () -> Void)? = nil) {
        phase = .speaking
        useHisVoice()
        speaker.say(words) { [weak self] in
            MainActor.assumeIsolated {
                self?.phase = .idle
                next?()
            }
        }
    }

    private func context() async -> [String: Any] {
        var c: [String: Any] = [
            "now": Date().timeIntervalSince1970 * 1000,
            "home": store.homeAddress,
            "dialect": store.mandarin ? "mandarin" : "cantonese",
            "english": store.britishEnglish ? "uk" : "us",
            "tasks": await actions.openTasks(),
            "alarms": store.alarms.map { alarm -> [String: Any] in
                var a: [String: Any] = ["id": alarm.id.uuidString, "label": alarm.label]
                if let at = alarm.at {
                    a["at"] = at.timeIntervalSince1970 * 1000
                } else {
                    a["hour"] = alarm.hour
                    a["minute"] = alarm.minute
                    a["weekdays"] = alarm.weekdays
                }
                return a
            },
            "recents": store.recents.map { ["id": $0.id.uuidString, "title": $0.title, "url": $0.url] },
            "howtos": store.howTos.map { h -> [String: Any] in
                ["id": h.id.uuidString, "title": h.title, "keywords": h.keywordList, "steps": h.stepList]
            }
        ]
        if let pending { c["pending"] = pending }
        return c
    }
}
