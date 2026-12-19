import SwiftUI
import Translation
import UIKit
import UserNotifications
import WebKit

extension Assistant {
    func showMedicine(_ screen: MedScreen) {
        beginTurn()
        if phase == .speaking { speaker.stop() }
        phase = .idle
        pending = nil
        heard = ""
        show("", en: "")
        medScreen = screen
    }

    func editMedicine(_ form: MedReminder) {
        showMedicine(.edit)
        draft = form
    }

    func fillForm(_ form: MedReminder, with said: String, spoken: Bool, visit thisVisit: Int) async {
        var text = said, filled = brain.fillMedicine(said.traditional, form)
        if spoken && !filled.heard {          // medicine names are often English
            let english = await listener.hearAgainInEnglish()
            guard visit == thisVisit else { return }
            let second = brain.fillMedicine(english, form)
            if !english.isEmpty && second.heard {
                text = english
                filled = second
            }
        }
        phase = .idle
        if filled.save { return saveMedicine() }
        draft = filled.draft
        draftSaid = text.simplified
        draftProblem = ""
        speak(filled.say) { AudioSession.release() }
    }

    func saveMedicine() {
        guard var form = draft else { return }
        form.meds = form.meds.map { med in
            var tidy = med
            tidy.name = med.name.trimmingCharacters(in: .whitespacesAndNewlines)
            return tidy
        }.filter { !$0.name.isEmpty }
        form.times = Array(Set(form.times)).sorted()
        if form.meds.isEmpty || form.days.isEmpty {
            draftProblem = form.meds.isEmpty ? "还没有药名。" : "请选哪几天。"
            speak(form.meds.isEmpty ? spoken("仲未有藥名。", "還沒有藥名。") : spoken("揀返邊幾日。", "請選哪幾天。")) { AudioSession.release() }
            return
        }
        form.days.sort()
        store.keep(form)
        showMedicine(.list)
        Task {
            let allowed = await actions.allowNotifications()
            actions.scheduleMedicines()
            if allowed {
                speak(spoken("較好喇。到時我會提你。", "設好了。到時候我會提醒你。")) { AudioSession.release() }
            } else {
                // Saved all the same, so nothing to try again. The red bar on the home screen asks to turn it on.
                tell("記低咗，但係到時可能唔會響。", "記下了，但是到時候可能不會響。", en: "Saved, but notifications are off. Turn them on in Settings > Apps > 咩都得 > Notifications.")
                pose = "GoatSorry"
                speak(voice)
            }
        }
    }

    func deleteMedicine(_ id: UUID) {
        let gone = store.medicines.first { $0.id == id }
        store.medicines.removeAll { $0.id == id }
        actions.scheduleMedicines()
        showMedicine(.list)
        guard let gone else { return }
        offerUndo("已删掉药提醒") { [self] in
            store.medicines.append(gone)
            actions.scheduleMedicines()
            showMedicine(.list)
        }
    }

    /// She pressed the notification, or one of its answers.
    func medicineAnswered(_ reminder: UUID, _ minutes: Int, on day: Date, answer: String) {
        guard let dose = store.doses(on: day).first(where: { $0.reminder.id == reminder && $0.minutes == minutes }) else { return }
        switch answer {
        case "took": record(dose, dose.left.map { $0.name }, took: true)
        case "skip": record(dose, dose.left.map { $0.name }, took: false)
        case "later": actions.remindLater(dose)
        case UNNotificationDismissActionIdentifier: break          // the next hourly one is already waiting
        default: openDose(dose)
        }
    }

    func openDose(_ which: Dose) {
        showMedicine(.dose)
        dose = which
        guard !which.left.isEmpty else { return }
        let names = which.left.map { med in med.note.isEmpty ? med.name : med.name + "，" + spokenNote(med.note) }.joined(separator: "。")
        let early = which.due > Date()
        speak((early ? "" : spoken("夠鐘食藥喇。", "吃藥時間到了。")) + names + "。") { AudioSession.release() }
    }

    /// "等一下" on the screen.
    func laterDose(_ which: Dose) {
        actions.remindLater(which)
        goHome()
    }

    func spokenNote(_ note: String) -> String {
        store.mandarin ? note : note.replacingOccurrences(of: "不要喝", with: "唔好飲").replacingOccurrences(of: "不要吃", with: "唔好食")
            .replacingOccurrences(of: "多喝水", with: "飲多啲水").replacingOccurrences(of: "吃", with: "食")
    }

    /// Her answer, from the screen.
    func answerDose(_ which: Dose, _ names: [String], took: Bool) {
        record(which, names, took: took)
        let after = store.doses(on: which.day).first { $0.id == which.id }
        if let after, !after.left.isEmpty {          // some of them are still waiting
            dose = after
            return
        }
        showMedicine(.list)
        if took { cheered = Date() }
        let list = names.joined(separator: "、")
        speak(took ? spoken("好，記低咗。\(list)食咗喇。", "好，記下了。\(list)吃了。") : spoken("好，今次跳過。記低咗。", "好，這次跳過。記下了。")) { AudioSession.release() }
    }

    func record(_ dose: Dose, _ names: [String], took: Bool) {
        var entry = store.doseLog[dose.id] ?? DoseRecord()
        entry.at = Date()
        if took { entry.took += names } else { entry.skipped += names }
        entry.ids = (entry.ids ?? []) + dose.reminder.meds.filter { names.contains($0.name) }.map { $0.id }
        store.doseLog[dose.id] = entry
        actions.dropLater(dose)
        actions.scheduleMedicines()
    }

    /// Pressed by mistake: as if she hadn't answered yet.
    func clearDose(_ which: Dose) {
        store.doseLog[which.id] = nil
        actions.scheduleMedicines()
        dose = store.doses(on: which.day).first { $0.id == which.id }
        if dose == nil { showMedicine(.list) }          // it was from a reminder that has since changed
    }

    /// "食咗喇": clear when one dose is waiting; otherwise she picks.
    func tookIt() {
        // Only a dose whose time has come is recorded straight away. She may have forgotten that she already
        // told him about the last one, and then the next one would quietly disappear.
        let open = store.doses(on: Date()).filter { !$0.left.isEmpty }
        let waiting = open.filter { $0.due <= Date() }
        if waiting.count == 1 {
            answerDose(waiting[0], waiting[0].left.map { $0.name }, took: true)
        } else if waiting.isEmpty, let next = open.first(where: { $0.due <= Date().addingTimeInterval(3 * 3600) }) {
            showMedicine(.dose)
            dose = next
            speak(spoken("呢次仲未到時間。如果真係食咗，就撳「吃了」。唔肯定就問下屋企人先。", "這次還沒到時間。如果真的吃了，就按「吃了」。不確定就先問家人。")) { AudioSession.release() }
        } else {
            showMedicine(.list)
            // Already written down: say which time, so she doesn't take it twice.
            let done = store.doses(on: Date()).filter { $0.due <= Date() && !($0.record?.took ?? []).isEmpty }.last
            let clock = done.map { $0.due.clockWords.traditional } ?? ""
            speak(waiting.isEmpty && done != nil ? spoken("\(clock)嗰次，已經記低你食咗喇。唔使再食。", "\(clock)那次，已經記下你吃了。不用再吃。")
                  : waiting.isEmpty ? spoken("而家冇等緊你答嘅藥。", "現在沒有要記錄的藥。") : spoken("係邊一次呢？撳一下。", "是哪一次呢？按一下。")) { AudioSession.release() }
        }
    }
}
