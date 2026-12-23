import SwiftUI
import Translation
import UIKit
import UserNotifications
import WebKit

extension Assistant {
    func toggleShopping(_ item: ShopItem) {
        guard let row = shopping.firstIndex(where: { $0.id == item.id }) else { return }
        shopping[row].buy.toggle()
        hush()
    }

    /// Everything still ticked goes to her list in Reminders.
    func saveShopping() {
        let wanted = shopping.filter { $0.buy }.map { $0.name }
        guard !wanted.isEmpty else { return goHome() }
        beginTurn()
        speaker.stop()
        pending = nil
        phase = .thinking
        let thisVisit = visit
        Task {
            do {
                var added: [String] = []
                for name in wanted { added.append(try await actions.addTask(title: name, due: nil, hasTime: false)) }
                store.forgetDone(added)                    // one line for all of it
                store.noteDone(.wrote, wanted.joined(separator: "、"), ref: added.first ?? "")
                guard visit == thisVisit else { return }
                heard = ""
                tell("好，加咗落清單。", "好，加到清單了。", en: "Saved to the list.")
                await openList()
            } catch {
                guard visit == thisVisit else { return }
                couldNot("加唔到落清單。", "加不到清單。", en: "Reminders isn't allowed.")
            }
            refreshHome()
            speak(voice) { AudioSession.release() }
        }
    }

    /// "农历十一月初八", for the home screen. Worked out once a day.
    var moonToday: String {
        let now = Calendar.current.dateComponents([.year, .month, .day], from: Date())
        let key = "\(now.year ?? 0)-\(now.month ?? 0)-\(now.day ?? 0)"
        if todayMoon.day != key {
            let day = brain.moonMonth(now.year ?? 2026, now.month ?? 1)?.days.first { $0.id == now.day }
            todayMoon = (key, day?.whole.components(separatedBy: CharacterSet(charactersIn: ",，")).first ?? "")
        }
        return todayMoon.words
    }

    func openMoon() { run("開農曆", shown: "看农历") }

    func turnMoon(by months: Int) {
        guard let now = moon else { return }
        hush()
        let count = now.year * 12 + now.month - 1 + months
        if var next = brain.moonMonth(count / 12, count % 12 + 1), next.days.contains(where: { !$0.moon.isEmpty }) {
            next.want = now.want
            moon = next
        }
    }

    /// The good days she wants to see in the calendar: "move", "wed". "" for none.
    func showGoodDays(_ deed: String) {
        moon?.want = deed
    }

    /// The dish she named, or else the last video or web search she opened.
    func keepRecipe(_ dish: String) -> Bool {
        if !dish.isEmpty {
            let words = dish.isEnglish ? dish + " recipe" : dish + " 做法"
            var link = URLComponents(string: "https://www.youtube.com/results")
            link?.queryItems = [URLQueryItem(name: "search_query", value: words)]
            guard let url = link?.url else { return false }
            store.keepRecipe(title: dish, url: url.absoluteString)
            return true
        }
        if let page = web ?? pageBefore {            // "save this": the page she is looking at
            store.keepRecipe(title: page.title, url: page.current.absoluteString)
            return true
        }
        guard let last = store.recents.first(where: { $0.url.contains("youtube.com/results") || $0.url.contains("google.com/search") }) else {
            tell("你仲未睇過食譜。講個餸名俾我聽,例如「紅燒肉食譜」。", "你還沒看過食譜。告訴我菜名，例如「紅燒肉食譜」。".simplified, en: "She hasn't opened a recipe yet. Say a dish.")
            return false
        }
        let name = last.title.replacingOccurrences(of: "YouTube: ", with: "").replacingOccurrences(of: "Google: ", with: "")
        store.keepRecipe(title: name, url: last.url)
        return true
    }

    /// From the wheels.
    func startTimer(_ seconds: Int) {
        let parts = [(seconds / 3600, "小時"), (seconds % 3600 / 60, "分鐘"), (seconds % 60, "秒")].filter { $0.0 > 0 }
        pending = nil
        run("計時" + parts.map { "\($0.0)\($0.1)" }.joined(), shown: "计时 " + parts.map { "\($0.0)\($0.1)" }.joined().simplified)
    }

    func toggleTimer(_ alarm: SavedAlarm) {
        UIImpactFeedbackGenerator(style: .medium).impactOccurred()
        if alarm.pausedLeft == nil { actions.pauseTimer(alarm.id) } else { actions.resumeTimer(alarm.id) }
    }

    /// From the countdown at the top.
    func stopTimer(_ alarm: SavedAlarm) {
        UIImpactFeedbackGenerator(style: .medium).impactOccurred()
        if !actions.cancelAlarms([alarm.id]) { alarmStuck() }
    }

    /// The web page she is reading now. Pressing again takes it off.
    func toggleRecipe(_ page: WebPage) {
        let address = page.current.absoluteString
        if store.recipes.contains(where: { $0.url == address }) {
            store.recipes.removeAll { $0.url == address }
            store.forgetDone(["saved " + address])
        } else {
            store.keepRecipe(title: page.title, url: address)
        }
    }

    func openRecipes() {
        if store.recipes.isEmpty {
            tell("你仲未有收藏。睇緊網頁或者片嗰陣,撳「收藏」就得。", "你還沒有收藏。看網頁或影片的時候，按「收藏」就行。".simplified, en: "Nothing saved yet. Press Save while reading one.")
        } else {
            tell("呢啲係你收藏咗嘅嘢。", "這是你的收藏。".simplified, en: "Her saved pages and videos.")
            recipesOpen = true
        }
        pose = "GoatChef"
    }

    func showSaved() { run("我嘅收藏", shown: "我的收藏") }

    func openRecipe(_ recipe: Recent) {
        guard let url = URL(string: recipe.url) else { return }
        speaker.stop()
        Task { await openApp(url) }
    }

    /// "Charge the phone / charger, battery" with one step per line in the notes. English is put into Chinese once.
    /// Gives back what Family settings should say.
    func loadHowTos() async -> String {
        guard let rows = await actions.readHowTos() else {
            store.sharedHowTos = []
            return "No list called \"\(Actions.howToList)\" yet."
        }
        var all: [HowTo] = [], untranslated = 0
        for row in rows where !row.title.isEmpty && !row.notes.isEmpty {
            let source = row.title + "\n" + row.notes
            if let before = store.sharedHowTos.first(where: { $0.source == source }) {
                all.append(before)
                continue
            }
            let names = row.title.components(separatedBy: CharacterSet(charactersIn: "/／")).map { $0.trimmingCharacters(in: .whitespaces) }
            var item = HowTo()
            item.title = names.first ?? row.title
            var others = names.dropFirst().joined(separator: ",")
            var lines = row.notes.components(separatedBy: .newlines)
                .map { $0.replacingOccurrences(of: "^\\s*(?:\\d+[.、)）]|[-•*])\\s*", with: "", options: .regularExpression).trimmingCharacters(in: .whitespaces) }
                .filter { !$0.isEmpty }
            let foreign = ([item.title] + lines).filter { $0.isEnglish }
            var done = true
            if !foreign.isEmpty {
                let chinese = await translator.translate(foreign, toEnglish: false, patience: 10, mayDownload: false) ?? []
                if chinese.count == foreign.count {
                    let pairs = Dictionary(zip(foreign, chinese), uniquingKeysWith: { first, _ in first })
                    others += "," + (item.title.isEnglish ? item.title : "")
                    item.title = pairs[item.title] ?? item.title
                    lines = lines.map { pairs[$0] ?? $0 }
                } else {
                    done = false
                    untranslated += 1
                }
            }
            item.keywords = others
            item.steps = lines.joined(separator: "\n")
            item.source = done ? source : nil          // not translated yet: try again next time
            all.append(item)
        }
        store.sharedHowTos = all
        let count = all.count == 1 ? "1 how-to" : "\(all.count) how-tos"
        return "✓ \(count) from Reminders." + (untranslated > 0 ? " \(untranslated) still in English: download English above, then press Refresh." : "")
    }

    func tellMoney(_ amount: Double, from: String, to: String, visit thisVisit: Int) async {
        if from == "USD" && to != "USD" { return await tellOneRate(amount, to: to, visit: thisVisit) }
        let found = try? await actions.exchangeRate(from: from, to: to)
        guard visit == thisVisit else { return }
        var facts: [String: Any] = ["amount": amount, "from": from, "to": to, "rate": found?.rate ?? 0, "mandarin": store.mandarin]
        if let day = found?.day, !Calendar.current.isDateInToday(day) {          // a saved rate: he says which day's
            facts["month"] = Calendar.current.component(.month, from: day)
            facts["day"] = Calendar.current.component(.day, from: day)
        }
        guard found != nil, let words = brain.money(facts) else {
            return couldNot("我而家攞唔到匯率嘅資料。", "我現在查不到匯率的資料。", en: "Couldn't reach the exchange rate service.", settings: false)
        }
        show(words.show, en: words.en)
        pose = "GoatNotes"
        voice = words.say
    }
}
