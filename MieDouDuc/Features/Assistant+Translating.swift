import SwiftUI
import Translation
import UIKit
import UserNotifications
import WebKit

extension Assistant {
    func openCamera() {
        beginTurn()
        speaker.stop()
        phase = .idle
        pending = nil
        heard = ""
        show("", en: "")
        cameraOpen = true
    }

    /// nil: she pressed Back.
    func tookPicture(_ picture: UIImage?) {
        cameraOpen = false
        guard let picture else { return goHome() }
        beginTurn()
        tapped = true
        heard = "拍照看字"
        show("", en: "")
        phase = .thinking
        let thisVisit = visit
        Task {
            try? await Task.sleep(for: .seconds(0.5))          // let the camera close first
            let lines = await PhotoReader.read(picture)
            guard visit == thisVisit else { return }
            guard let page = brain.photo(lines), !page.items.isEmpty || !page.nutrition.isEmpty else {
                return photoFailed("我睇唔到有字。影近啲，對準啲字，再試多次。", "我看不到字。拍近一點，對準字，再試一次。", en: "No words found in the picture.")
            }
            guard !page.tooMuch else {
                tell("字好多。行近啲，淨係影你想睇嗰部分。", "字很多。走近一點，只拍你想看的部分。", en: "There is a lot of text. Move closer and take just the part you want.")
                return showPhoto(page)
            }
            await translatePage(page, visit: thisVisit)
        }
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
        buttons = [ReplyButton(label: "📷 再拍一张", text: "影相翻譯", english: "Take another")]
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
                cantonese = "呢個係成分表。" + (first.isEmpty ? "" : "主要係\(first.traditional)。") + cantonese
                written = "这是成分表。" + (first.isEmpty ? "" : "主要是\(first)。") + written
                meaning = "An ingredients list. " + meaning
            }
            tell(cantonese.traditional, written, en: meaning)
        case .menu:
            tell("呢個係餐牌。撳一下菜名，我讀俾你聽。", "這是餐牌。按一下菜名，我讀給你聽。", en: "A menu. Tap a dish to hear it. EN says it in English to the waiter.")
        case .text:
            let words = page.items.map { $0.zh }.filter { !$0.isEmpty }.joined(separator: "。")
            if page.items.count <= 3 {
                tell(words.traditional, words.traditional, en: "What it says.")
            } else {
                tell("上面寫住呢啲。撳一下，我讀俾你聽。", "上面寫了這些。按一下，我讀給你聽。", en: "What it says. Tap a line to hear it.")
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
        show(chinese, en: english, buttons: help + (once ? [] : [Assistant.doneTranslating]))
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
        show(chinese, en: english, buttons: once ? [] : [Assistant.doneTranslating])
        saidBefore = ""
        replied = true
        interpreted = Interpreted(hers: false, english: english, chinese: chinese)
        speak(chinese.traditional) { AudioSession.release() }
    }

    /// Out of translating: after this he listens to her as usual.
    static let doneTranslating = ReplyButton(label: "✓ 翻译完了", text: "唔譯喇", english: "Done translating")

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
