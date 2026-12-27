import SwiftUI
import Translation
import UIKit
import UserNotifications
import WebKit

extension Assistant {
    /// The camera screen. `album`: straight to her photos.
    func openCamera(album: Bool = false) {
        beginTurn()
        speaker.stop()
        phase = .idle
        pending = nil
        heard = ""
        show("", en: "")
        shot = nil
        albumFirst = album
        cameraOpen = true
    }

    /// Back on the camera screen goes one step: from a photo to the live camera, from the camera to "how?".
    func cameraBack() {
        beginTurn()
        speaker.stop()
        if shot != nil {
            shot = nil
            if photo != nil { cameraOpen = false }          // the photo was opened from its list
        } else {
            cameraOpen = false
            run("翻譯", shown: "翻译")
        }
    }

    /// A photo she took or picked. Every word on it comes out in Chinese; a food label also gets its cards.
    func tookPicture(_ picture: UIImage) {
        beginTurn()
        speaker.stop()
        let taken = PhotoShot(picture: picture)
        shot = taken
        photo = nil          // a new photo: any list still underneath belongs to the old one
        let thisVisit = visit
        Task {
            let lines = await PhotoReader.read(picture)
            guard visit == thisVisit else { return }
            var marks = PhotoReader.blocks(lines).filter { $0.text.contains { $0.isASCII && $0.isLetter } }
            guard !marks.isEmpty else { return finish(taken, [], .noWords) }
            var label: PhotoPage?
            if let page = brain.photo(lines), page.kind == .label, !page.items.isEmpty || !page.nutrition.isEmpty {
                label = await inChinese(page)
                guard visit == thisVisit else { return }
            }
            let found = await translator.translate(marks.map { readable($0.text) }, toEnglish: false)
            guard visit == thisVisit else { return }
            if let found, found.contains(where: { !$0.isEmpty }) {
                for index in marks.indices where found.indices.contains(index) { marks[index].chinese = found[index] }
                finish(taken, marks.filter { !$0.chinese.isEmpty }, .ready)
            } else if label?.nutrition.isEmpty ?? true {
                return finish(taken, [], .failed)
            } else {
                finish(taken, [], .ready)          // a nutrition panel has its own Chinese; "see photo" still shows this photo
            }
            guard let label, !label.nutrition.isEmpty || label.items.contains(where: { !$0.zh.isEmpty }) else { return }
            cameraOpen = false
            tapped = true
            describe(label)
            showPhoto(label)
        }
    }

    private func finish(_ taken: PhotoShot, _ marks: [PhotoMark], _ state: PhotoShot.State) {
        var done = taken
        done.marks = marks
        done.state = state
        shot = done
        if state == .ready { lastShot = done }
    }

    /// "See photo" under a label, and "last photo" on the camera.
    func seePhoto() {
        guard let last = lastShot else { return }
        if !cameraOpen {
            speaker.stop()
            albumFirst = false
            cameraOpen = true          // the list stays underneath, for Back
        }
        shot = last
    }

    /// Puts the Chinese in, says the short line and shows the page.
    func translatePage(_ found: PhotoPage, visit thisVisit: Int) async {
        let page = await inChinese(found)
        guard visit == thisVisit else { return }
        guard !page.nutrition.isEmpty || page.items.contains(where: { !$0.zh.isEmpty }) else {
            return photoFailed("我睇到啲字，但係而家譯唔到。再影多次啦。", "我看到字了，但是現在翻譯不了。請再拍一次。", en: "Apple's translation isn't ready. Family settings > Translation > Download.")
        }
        heard = ""
        describe(page)
        showPhoto(page)
    }

    /// `describe` or `tell` has said the line; this puts the page under it.
    func showPhoto(_ page: PhotoPage) {
        heard = ""
        photo = page
        aiNote = false          // read on the phone: no AI note, even when nothing is said
        buttons = [ReplyButton(label: "看照片", text: "#photo", english: "See photo"), ReplyButton(label: "📷 再拍一张", text: "影相翻譯", english: "Take another")]
        speak(voice) { AudioSession.release() }
    }

    /// She would rather have all of it than take another picture.
    func translateAll() {
        guard var page = photo, page.tooMuch else { return }
        beginTurn()
        page.tooMuch = false
        show("", en: "")          // the button goes while he works, so a second press does nothing
        phase = .thinking
        let thisVisit = visit
        Task { await translatePage(page, visit: thisVisit) }
    }

    /// An ingredient: its explanation opens under it (or closes), and he reads it.
    func tapIngredient(_ item: PhotoItem) {
        guard !item.about.isEmpty else { return readAloud(item) }
        if photo?.open == item.id {
            photo?.open = nil
            speaker.stop()
        } else {
            photo?.open = item.id
            readOut((item.zh.isEmpty ? item.en : item.zh) + "。" + item.about, skippingBrackets: true)
        }
    }

    /// Read on request. For an ingredient, what is in brackets stays on the screen only; a sign or an instruction is read whole.
    func readOut(_ words: String, skippingBrackets: Bool = false) {
        let spoken = skippingBrackets ? words.replacingOccurrences(of: "[（(][^）)]*[）)]", with: "", options: .regularExpression) : words
        speak(spoken.traditional, evenIfMuted: true) { AudioSession.release() }
    }

    func photoFailed(_ cantonese: String, _ mandarin: String, en: String) {
        heard = ""
        tell(cantonese, mandarin, en: en)
        buttons = [ReplyButton(label: "📷 再拍一张", text: "影相翻譯", english: "Take another")]
        pose = "GoatSorry"
        speak(voice) { AudioSession.release() }
    }

    /// Fills in the Chinese for every line he doesn't already know.
    func inChinese(_ page: PhotoPage) async -> PhotoPage {
        var page = page, texts: [String] = []
        var places: [(row: Int, isNote: Bool)] = []
        for (row, item) in page.items.enumerated() {
            if item.zh.isEmpty {
                texts.append(readable(item.name.isEmpty ? item.en : item.name))
                places.append((row, false))
            }
            if !item.note.isEmpty {
                texts.append(readable(item.note))
                places.append((row, true))
            }
        }
        let found = await translator.translate(texts, toEnglish: false)
        for (index, place) in places.enumerated() {
            let chinese = found.flatMap { $0.indices.contains(index) ? $0[index] : nil } ?? ""
            if place.isNote { page.items[place.row].note = chinese } else { page.items[place.row].zh = chinese }
        }
        return page
    }

    /// Signs are often all capitals, which translate badly.
    func readable(_ text: String) -> String {
        guard text == text.uppercased() else { return text }
        let small = text.lowercased()
        return small.prefix(1).uppercased() + small.dropFirst()
    }

    func describe(_ page: PhotoPage) {
        switch page.kind {
        case .label:
            var cantonese = page.words.say, written = page.words.show, meaning = page.words.english
            if page.nutrition.isEmpty {
                // Ingredients alone: what it mostly is, then anything worth a second look.
                // "Mostly" only if the first three all translated; otherwise later ones would pass for the main ones.
                let top = page.items.filter { !$0.head }.prefix(3)
                let first = top.contains { $0.zh.isEmpty } ? "" : top.map { $0.zh }.joined(separator: "、")
                if !first.isEmpty {
                    cantonese = "主要係\(first.traditional)。" + cantonese
                    written = "主要是\(first)。" + written
                }
            }
            tell(cantonese.traditional, written, en: meaning)
        case .menu:
            tell("", "", en: "")          // only the translation: no talk about it
        case .text:
            let words = page.items.map { $0.zh }.filter { !$0.isEmpty }.joined(separator: "。")
            if page.items.count <= 3 {
                tell(words.traditional, words.traditional, en: page.items.map { $0.en }.joined(separator: ". "))          // EN: the words as printed
            } else {
                tell("", "", en: "")
            }
        }
    }

    func readAloud(_ item: PhotoItem) {
        readOut((item.zh.isEmpty ? item.en : item.zh) + (item.note.isEmpty ? "" : "。" + item.note), skippingBrackets: !item.name.isEmpty)
    }

    /// For the waiter or the shop.
    func sayToThem(_ item: PhotoItem, ordering: Bool) {
        speak(ordering ? "I would like the \(item.en), please." : item.en, evenIfMuted: true, inEnglish: true) { AudioSession.release() }
    }

    /// `once`: she asked how to say one thing. Afterwards he listens normally again, instead of translating everything.
    func tellThem(_ words: String, once: Bool = false, visit thisVisit: Int) async {
        let help = buttons                     // 911, when what she says sounds like an emergency
        if words.isEnglish { return await tellHer(words, once: once, visit: thisVisit) }
        let chinese = brain.plain(words)
        let found = await translator.translate([chinese], toEnglish: true)
        guard visit == thisVisit else { return }
        guard let english = found?.first, !english.isEmpty else { return cannotTranslate() }
        pending = once ? nil : ["kind": "say"]              // and the next thing too
        pendingSince = Date()
        show(chinese, en: english, buttons: help)
        replied = true
        interpreted = Interpreted(hers: true, english: english, chinese: chinese)
        speak(english, evenIfMuted: true, inEnglish: true) { AudioSession.release() }
    }

    /// What the other person said, in Chinese.
    func tellHer(_ english: String, once: Bool = false, visit thisVisit: Int) async {
        guard !english.isEmpty else {
            phase = .idle                       // the last sentence and its buttons are still there
            AudioSession.release()
            return
        }
        let found = await translator.translate([english], toEnglish: false)
        guard visit == thisVisit else { return }
        guard let chinese = found?.first, !chinese.isEmpty else { return cannotTranslate() }
        keepTurn()
        heard = ""
        pending = once ? nil : ["kind": "say"]              // what she says next is her answer
        pendingSince = Date()
        show(chinese, en: english)
        saidBefore = ""
        replied = true
        interpreted = Interpreted(hers: false, english: english, chinese: chinese)
        speak(chinese.traditional) { AudioSession.release() }
    }

    func cannotTranslate() {
        pending = ["kind": "say"]              // her next try is still for translating
        pendingSince = Date()
        couldNot("我而家譯唔到。", "我現在翻譯不了。", en: "Apple's translation isn't ready. Family settings > Translation > Download.")
        speak(voice) { AudioSession.release() }
    }

    func sayAgain() {
        guard let interpreted else { return }
        let words = interpreted.hers ? interpreted.english : interpreted.chinese.traditional
        speak(words, evenIfMuted: true, inEnglish: interpreted.hers) { AudioSession.release() }
    }

    /// Their turn: he listens in English.
    func hearThem() { listen(answering: true, toEnglish: true) }

    /// For the English line in her bubble.
    func plainChinese(_ words: String) -> String { brain.plain(words) }
}
