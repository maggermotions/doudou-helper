import SwiftUI
import Translation
import UIKit
import UserNotifications
import WebKit

extension Assistant {
    func bigButton() {
        switch phase {
        case .listening:
            // He opened the microphone himself, and she presses because that's how she always starts: keep listening.
            if askedByApp && heard.isEmpty && !reminding && !nudged {
                nudged = true
                UIImpactFeedbackGenerator(style: .heavy).impactOccurred()
                return
            }
            listener.finish()
        case .thinking: break
        case .idle, .speaking: listen()
        }
    }

    /// Called by the Action button, Back Tap or the momhelper://talk link.
    /// Works like the button on screen: press to start, press again to finish.
    func physicalButtonPressed() {
        if UIApplication.shared.applicationState == .active { bigButton() } else { listenWhenOpen = true }
    }

    /// For Family settings.
    func testMicrophone() async -> String {
        beginTurn()
        speaker.stop()
        phase = .idle
        return await listener.check(mandarin: store.mandarin)
    }

    /// From the listening screen. A question he just asked stays open, so she can write the answer.
    func startTyping() {
        let english = hearingEnglish
        beginTurn()
        speaker.stop()
        if phase == .listening { heard = "" }          // half-heard words go; her last question stays on screen above the answer
        phase = .idle
        AudioSession.release()
        typingEnglish = english
        typing = true
    }

    /// She changed her mind and wants to talk after all.
    func talkInstead() {
        let english = typingEnglish
        listen(answering: pending != nil || english, toEnglish: english)
    }

    func sendTyped(_ words: String) {
        let text = words.trimmingCharacters(in: .whitespacesAndNewlines)
        guard typing, !text.isEmpty else { return }
        if typingEnglish {
            beginTurn()
            heard = text
            tapped = false
            phase = .thinking
            let thisVisit = visit
            Task { await tellHer(text, visit: thisVisit) }
        } else {
            run(text)
            tapped = false          // show her what she wrote, like what she says
        }
    }

    func listen(answering: Bool = false, toEnglish: Bool = false) {
        beginTurn()
        cameraOpen = false          // the Action button: the camera screen would hide the listening
        if !answering { cameFromList = false }      // she started something new by voice
        hearingEnglish = toEnglish
        tapped = false
        micLevel.quiet()
        speaker.stop()
        askedByApp = answering
        nudged = false
        replied = false
        followUp = ((pending != nil && !quietly) || answering) && !say.isEmpty && medScreen == nil && !listOpen && !toEnglish
        listener.closing = toEnglish ? "" : store.closing
        listener.quietMeansDone = store.quietSeconds
        listener.hints = hints()
        heard = ""
        reminding = false
        // Quick answers finish by themselves, so saying 啱 doesn't need another press.
        let quick = Pending(pending)?.kind.map { [PendingKind.confirm, .ampm, .mode, .who, .where_, .pick, .done, .alarmTime, .editTime, .taskWhen, .taskRepeat, .timer, .unwell].contains($0) } ?? false
        needsTap = store.tapToFinish && !(answering && quick) && !toEnglish
        let tongue: Listener.Tongue = toEnglish ? .english : store.mandarin ? .mandarin : .cantonese
        phase = .thinking              // "one moment" until the microphone is really open
        openingMicrophone = true
        Task {
            do {
                try await listener.start(needsTap ? .tapToFinish : .stopsByItself, in: tongue)
                openingMicrophone = false
                phase = .listening
                UIImpactFeedbackGenerator(style: .heavy).impactOccurred()
            } catch Listener.Problem.cancelled {
                return                 // whoever cancelled it has already moved on
            } catch {
                openingMicrophone = false
                phase = .idle
                if medScreen == .edit {          // keep what's on the form
                    draftProblem = "我现在听不到。可以打字。"
                    AudioSession.release()
                    return
                }
                let wheels = alarmAsked, changing = alarmEditing          // the message must not take away alarm wheels she is using
                if case .noRecognizer? = error as? Listener.Problem {
                    couldNot("我而家聽唔到，可能冇上網。", "我現在聽不到，可能沒有上網。", en: whyNot(error), settings: false)
                } else {
                    couldNot("我而家聽唔到。", "我現在聽不到。", en: whyNot(error))
                }
                alarmAsked = wheels
                alarmEditing = changing
                speak(voice)
            }
        }
    }

    /// For the family, when EN is on.
    func whyNot(_ error: Error) -> String {
        switch error as? Listener.Problem {
        case .noPermission?: "The microphone or speech permission is off. Turn it on in Family settings."
        case .noRecognizer?: "Cantonese speech recognition isn't available right now. Check the internet. On a Mac's pretend iPhone it may never work."
        case .noMicrophone?: "No microphone was found."
        default: "Cannot listen: \(error.localizedDescription)"
        }
    }

    func remindHerToTap() {
        reminding = true
        UINotificationFeedbackGenerator().notificationOccurred(.warning)
        if store.muted {
            listener.reminderDone()
            return
        }
        useHisVoice()
        speaker.say(spoken("講完未呀？講完就撳一下。", "說完了嗎？說完就按一下。"), whileListening: true) { [weak self] in
            MainActor.assumeIsolated { self?.listener.reminderDone() }
        }
    }

    func finishedListening(_ text: String) {
        openingMicrophone = false
        reminding = false
        speaker.stop()
        phase = .thinking
        let thisVisit = visit
        if hearingEnglish {
            hearingEnglish = false
            Task { await tellHer(text, visit: thisVisit) }
            return
        }
        Task {
            var words = text
            if words.isEmpty { words = await listener.hearAgain(mandarin: !store.mandarin) }
            guard visit == thisVisit else { return }
            if !words.isEmpty {
                heard = words
                await respond(to: words, spoken: true)
                return
            }
            phase = .idle
            // If the app asked and she said nothing, leave the question and its buttons on screen.
            if askedByApp, let action = pending?["action"] as? [String: Any], action["type"] as? String == "setAlarms" {
                // She may think it's done. It isn't.
                speak(spoken("個鬧鐘仲未較好。啱就撳「對」。", "鬧鐘還沒設好。對就按「對」。")) { AudioSession.release() }
            } else if askedByApp {
                AudioSession.release()
            } else if medScreen == .edit {
                speak(spoken("我聽唔到，再撳個掣講多次。", "我沒聽到，請再按一下按鈕說一次。")) { AudioSession.release() }
            } else if listener.microphoneWasDead {
                tell("我收唔到任何聲。可能而家有電話，或者第二樣嘢用緊個咪。等陣再試，或者改用打字。", "我收不到任何聲音。可能正在打電話，或者別的東西在用麥克風。請等一下再試，或者改用打字。", en: "No sound at all from the microphone. Is the phone on a call, or being mirrored or shared to a computer? Test it in Family settings.")
                pose = "GoatSorry"
                speak(voice)
            } else {
                tell("我聽唔到，再撳個掣講多次。", "我沒聽到，請再按一下按鈕說一次。", en: "Heard nothing. Press the button and try again.")
                pose = "GoatCantHear"
                speak(voice)
            }
        }
    }

    /// Words she is likely to say now, so the iPhone hears them right. Apple takes about a hundred, the likeliest first.
    func hints() -> [String] {
        var words: [String] = []
        switch Pending(pending)?.kind {
        case .some(.confirm), .some(.guess), .some(.done): words = store.mandarin ? ["对", "不对", "好", "不要"] : ["啱", "唔啱", "係", "唔係", "好", "唔要"]
        case .some(.mode): words = store.mandarin ? ["坐车", "走路", "开车", "Uber"] : ["搭車", "行路", "揸車", "Uber", "搭bus", "搭subway"]
        case .some(.where_): words = ["YouTube", "Google", store.mandarin ? "看影片" : "睇片"]
        case .some(.who), .some(.dest): words = (pending?["people"] as? [[String: Any]] ?? []).compactMap { ($0["names"] as? [String])?.first } + ["第一個", "第二個", "第三個"]
        default: break
        }
        words += store.mandarin ? ["打电话给妈妈", "打电话给", "视频", "我的收藏", "帮我翻译"] : ["打電話俾阿媽", "打電話俾", "打俾阿媽", "同阿媽視像", "去阿媽屋企", "我嘅收藏", "英文點講", "有冇嘢要提我", "幫我翻譯"]
        words += store.places.map { $0.name }
        words += ["Uber", "Costco", "Chase", "like", "Target", "Walgreens", "CVS", "YouTube", "Google", "WeChat", "Flushing", "Main Street", "bus", "subway", "appointment", "email", "order", "coupon", "recipe", "library", "Medicare", "FaceTime"]
        words += knownPeople.prefix(12).compactMap { ($0["names"] as? [String])?.first }
        words += knownPhones.prefix(40).compactMap { ($0["names"] as? [String])?.first }
        var seen = Set<String>()
        return words.filter { !$0.isEmpty && seen.insert($0.lowercased()).inserted }
    }
}
