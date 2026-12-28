import SwiftUI
import Translation
import UIKit
import UserNotifications
import WebKit

extension Assistant {
    /// For the family, with EN on: this wasn't what she meant. It goes on the list in Family settings.
    func markWrong() {
        guard !marked, !heard.isEmpty else { return }
        store.rememberMissed(heard, otherLanguage: "", did: english)
        marked = true
    }

    var listHiddenWords: String { spoken("我而家睇唔到你張清單。等陣再試多次。", "我現在看不到你的清單。等一下請再試一次。") }

    /// Thinks, and when an address is missing looks in Contacts or around her, then thinks again with what it found.
    func think(_ text: String, _ context: [String: Any]) async -> Reply {
        var facts = context
        for _ in 0..<4 {
            facts["found"] = placesFound
            let reply = brain.think(text, context: facts)
            switch reply.action {
            case .contacts?:
                await actions.ask(for: .contacts)
                await actions.readPeople()
                facts["people"] = knownPeople
                facts["noAddress"] = actions.withoutAddress
                facts["phones"] = knownPhones
                facts["contacts"] = await actions.answer(for: .contacts) == .yes ? "yes" : "no"
            case .findPlaces(let words)?:
                placesFound[words] = await actions.findPlaces(words)
            default:
                return reply
            }
        }
        facts["canFind"] = false
        return brain.think(text, context: facts)
    }

    func respond(to text: String, spoken: Bool = false) async {
        let thisVisit = visit
        if medScreen == .edit, let form = draft {
            await fillForm(form, with: text, spoken: spoken, visit: thisVisit)
            return
        }
        store.dropPastAlarms()
        if Date().timeIntervalSince(pendingSince) > (translating ? 300 : 180), Pending(pending)?.kind != .steps, flight == nil { pending = nil }          // a card on screen still listens
        placesFound = [:]
        var now = await context()
        let assisting = assistOn && store.smart && !translating
        let wasGuess = Pending(pending)?.kind == .guess          // the AI's idea, which she may now agree to
        aiNote = assistOn          // stays on while the AI is helping for her next few sentences
        let askHelper = store.smart && !translating && (pending == nil || quietly)
        now["helper"] = askHelper
        var reply = await think(text.traditional, now)
        if case .sayAgain? = reply.action {
            guard visit == thisVisit else { return }
            return repeatLast()
        }
        var noEnglish = false
        var heardAs = [text]                  // every way it was heard, for the online helper
        if !spoken && !reply.understood && text.isEnglish {
            // Written in English: the iPhone turns it into Chinese, and he tries again.
            let chinese = await translator.translate([text], toEnglish: false, patience: 6, mayDownload: false)?.first ?? ""
            guard visit == thisVisit else { return }
            noEnglish = chinese.isEmpty
            if !noEnglish {
                let second = await think(chinese.traditional, now)
                if second.understood { reply = second }
            }
        }
        if spoken && !reply.understood {
            // The iPhone's second and third guess at the same sound.
            var quick = now
            quick["canFind"] = false
            for guess in listener.guesses where !reply.understood && guess != text {
                let other = await think(guess.traditional, quick)
                if other.understood {
                    heard = guess
                    reply = other
                }
            }
        }
        if spoken && !reply.understood {
            // Perhaps she switched language: try the same sound in the other one.
            let again = await listener.hearAgain(mandarin: !store.mandarin)
            let second = await think(again.traditional, now)
            if !again.isEmpty && second.understood {
                heard = again
                reply = second
            } else {
                // Or she said it in English. Not when the first hearing is a whole Chinese sentence: he heard her right,
                // he just doesn't know how to do it, and the same sound forced into English only makes nonsense.
                let sentence = text.unicodeScalars.filter { (0x4E00...0x9FFF).contains($0.value) }.count >= 6
                let english = sentence ? "" : await listener.hearAgainInEnglish()
                heardAs += [again, english].filter { !$0.isEmpty }
                var careful = now
                careful["guess"] = true
                let third = await think(english, careful)
                if !english.isEmpty && third.understood {
                    heard = english
                    reply = third
                } else {
                    store.rememberMissed(text, otherLanguage: [again, english].filter { !$0.isEmpty }.joined(separator: " / "))
                }
            }
        }
        // Still nothing: Google's free AI puts it into plain wording, if the family turned that on. He asks her before doing anything.
        let named = heardAs.contains { actions.namesSomeone($0) }      // people's names stay here
        let hushed = Pending(now["pending"] as? [String: Any])?.kind == .address        // somebody's address stays here too
        // While she is lost, a plain Google or YouTube guess is not good enough: she never asked for the web, so the AI reads the lines first.
        var weakWeb = Pending(reply.pending)?.kind == .where_          // "a video, or Google?" only means he had no idea what she wanted
        if assisting, case .open(let link, _)? = reply.action {
            let host = link.host ?? ""
            let asked = heardAs.contains { $0.range(of: "google|youtube|谷歌|油管|搜|上網|上网|search", options: [.regularExpression, .caseInsensitive]) != nil }
            weakWeb = weakWeb || ((host.contains("google.") || host.contains("youtube.")) && !asked)
        }
        if (!reply.understood || weakWeb) && store.smart && !translating && !hushed && Date() > helperRests {
            var plain: String?
            aiNote = true
            let masked = actions.masking(heardAs)          // contacts' names stay here: the AI sees "Person A"
            do { plain = try await actions.understand(masked.words, recent: assisting ? recentLines(except: heardAs) : [], about: actions.masking([about(topic)]).words[0]) } catch { helperRests = Date().addingTimeInterval(180) }      // busy: don't keep her waiting each time
            for (stand, name) in masked.names { plain = plain?.replacingOccurrences(of: stand, with: name) }
            if let plain {
                guard visit == thisVisit else { return }
                var asIdea = now
                asIdea["ai"] = true
                asIdea["canFind"] = false
                let idea = brain.think(plain.traditional, context: asIdea)
                store.aiUses = Array(([AIUse(heard: heardAs.first ?? text, suggested: plain, used: idea.understood)] + store.aiUses).prefix(50))
                if idea.understood {
                    reply = idea
                    noEnglish = false
                } else if !assisting { aiNote = false }          // the AI had nothing: no purple 都都
            } else if !assisting { aiNote = false }
        }
        // He has an idea, but would search the map for nearly her whole sentence. The AI shortens it to what she is looking for.
        if reply.unsure {
            var first = now
            if askHelper && !named && !hushed && Date() > helperRests {
                var plain: String?
                aiNote = true
                do { plain = try await actions.understand([text]) } catch { helperRests = Date().addingTimeInterval(180) }
                guard visit == thisVisit else { return }
                if let plain {
                    first["tidy"] = true
                    first["helper"] = false
                    let tidy = await think(plain.traditional, first)
                    store.aiUses = Array(([AIUse(heard: text, suggested: plain, used: tidy.understood)] + store.aiUses).prefix(50))
                    if tidy.understood { reply = tidy } else if !assisting { aiNote = false }
                } else if !assisting { aiNote = false }
            }
            if reply.unsure {                    // no help: the nearest places for his own guess
                first = now
                first["helper"] = false
                reply = await think(text.traditional, first)
            }
        }
        // Second look: when the rules chose directions or a map, the AI reads the sentence too. If it hears a web search ("google bus to Flushing"), he asks her instead of opening the map.
        let mapPick: Bool = {
            if Pending(reply.pending)?.kind == .mode { return true }
            guard case .open(let link, _)? = reply.action else { return false }
            let text = link.absoluteString
            return text.contains("google.com/maps") || text.contains("maps.apple.com") || actions.transitLink(for: link) != nil
        }()
        if mapPick && reply.understood && askHelper && !named && !hushed && !aiNote && Date() > helperRests {
            var plain: String?          // a quiet second look: 都都 only turns purple if the AI changes his mind
            do { plain = try await actions.understand(heardAs) } catch { helperRests = Date().addingTimeInterval(180) }
            guard visit == thisVisit else { return }
            if let plain, plain.range(of: "^(?:上網|上网|搜)", options: .regularExpression) != nil {
                var asIdea = now
                asIdea["ai"] = true
                asIdea["canFind"] = false
                let idea = brain.think(plain.traditional, context: asIdea)
                store.aiUses = Array(([AIUse(heard: heardAs.first ?? text, suggested: plain, used: idea.understood)] + store.aiUses).prefix(50))
                if idea.understood { reply = idea; aiNote = true }
            }
        }
        guard visit == thisVisit else { return }      // she pressed Back: do nothing
        if reply.forgetTopic { topic = nil } else if let next = reply.topic { topic = next }
        misses = reply.understood ? 0 : misses + 1
        if reply.understood { store.noteUse(reply.kind) }          // 常用
        if assistOn && reply.understood { assistLeft -= 1; assistUntil = Date().addingTimeInterval(300) }          // only sentences he understood use up the AI's help, so a few misses don't end it
        if !spoken && !reply.understood { store.rememberMissed(text, otherLanguage: "") }
        if case .saveShopping? = reply.action { return saveShopping() }
        pending = reply.pending
        pendingSince = Date()
        if reply.understood { if case .tour? = reply.action {} else { tourReplied() } }          // the guide counts a real answer (not a miss, not a question left open, not its own restart)
        var meaning = reply.en
        if case .open(let url, recent: _)? = reply.action, actions.transitLink(for: url) != nil {
            meaning = meaning.replacingOccurrences(of: "Google Maps", with: "Transit (or Google Maps)")
        }
        // He says the name of the map that will really open.
        if case .open(let url, recent: _)? = reply.action, actions.mapLink(for: url).host == "maps.apple.com" {
            meaning = meaning.replacingOccurrences(of: "Google Maps", with: "Apple Maps")
            reply.show = reply.show.replacingOccurrences(of: "Google Maps", with: "Apple Maps")
            reply.say = reply.say.replacingOccurrences(of: "Google Maps", with: "Apple Maps")
        }
        if noEnglish { meaning = "He couldn't translate that. Download English in Family settings, or try simpler words." }
        // An amount said over the currency table: the table stays and its box changes. With one currency he also says the sum.
        if case .amount(let dollars)? = reply.action, !rateRows.isEmpty {
            saidBefore = heard
            replied = true
            if rateRows.count == 1 {
                await tellOneRate(dollars, to: rateRows[0].code, visit: thisVisit)
                guard visit == thisVisit, !rateRows.isEmpty else { return }          // no rate: he has already said so
                speak(voice) { AudioSession.release() }
            } else {
                rateAmount = dollars
                phase = .idle
                AudioSession.release()
            }
            return
        }
        let answered = followUp
        if medScreen == nil && !listOpen { keepTurn() }
        if wasGuess && assistOn && reply.understood && reply.pending == nil { assistLeft = 0; aiLog = []; aiNote = false }          // she agreed to what he suggested: the help is done
        let card = flight
        show(reply.show, en: meaning, buttons: reply.buttons)
        // The trip card stays through a miss, a question about the trip, or a page opened from it.
        var opens = false
        if case .open? = reply.action { opens = true }
        if let card, !reply.understood || reply.topic?["of"] as? String == "trip" || (card.searched && opens) {
            flight = card
            if pending == nil { pending = ["kind": "flight", "text": "機票"] }
        }
        saidBefore = tapped && !answered ? "" : heard
        replied = true
        pose = reply.pose
        voice = reply.say
        if Pending(reply.pending)?.string("id") == "trip", reply.en.hasPrefix("Step ") {
            tripStep = Pending(reply.pending)?.int("i")
            pose = "GoatTravel"
        }
        if reply.list {
            await openList()
            if todosHidden { voice = listHiddenWords }
        }
        guard visit == thisVisit else { return }

        do {
            switch reply.action {
            case .setAlarms(let alarms, replacing: let old)?:
                if let url = actions.clockAppURL(for: alarms, replacing: old) {
                    // His own alarm first. If the shortcut is missing or fails, it still rings.
                    clockTrial = (try? await actions.setAlarms(alarms, replacing: old)) == nil ? nil : alarms
                    clockDoneWords = reply.say
                    waitingForClock = true
                    await openApp(url)
                    phase = .idle
                    return                    // speaks when Shortcuts hands control back
                }
                try await actions.setAlarms(alarms, replacing: old)
                if alarms.count == 1 { lastAlarm = (id: alarms[0].id, at: Date()) }
                if old.isEmpty && alarms.contains(where: { $0.timer == nil }) { thumbsUp = Date() }          // a new alarm, not a change or a timer
            case .cancelAlarms(let ids)?:
                if !actions.cancelAlarms(ids) {
                    pending = nil
                    alarmStuck()
                    return
                }
            case .skipAlarms(let ids, on: let day)?:
                for id in ids { try await actions.skipAlarm(id, on: day) }
            case .torch(let on)?:
                torch(on)
            case .phoneTool(let which)?:
                tool = which
            case .tour?:
                tourWaiting = false
                speak(reply.say) { self.startTour() }
                return
            case .assistEnd?:
                assistLeft = 0
                aiNote = false
                aiLog = []
            case .assist?:
                assistLeft = 4                                  // her next few sentences
                aiNote = store.smart
                assistUntil = Date().addingTimeInterval(300)
                helperRests = .distantPast
            case .wifi?:
                speak(reply.say) { Task { await self.openWifi() } }
                return
            case .message(phone: let phone, name: let name, body: let body, location: let location)?:
                await writeText(to: phone, name: name, body: body, location: location, visit: thisVisit)
            case .calculator?:
                calculatorOpen = true
                pose = "GoatMath"
                if tapped {                             // she pressed: the keys are enough
                    phase = .idle
                    AudioSession.release()
                    return
                }
            case .timerPicker?:
                timerOpen = true
                if tapped {                             // she pressed: the wheels are enough
                    phase = .idle
                    AudioSession.release()
                    return
                }
            case .alarmPicker(let asked, let changing)?:
                alarmAsked = asked
                alarmEditing = store.alarms.first { $0.id.uuidString == changing }
                if tapped {
                    phase = .idle
                    AudioSession.release()
                    return
                }
            case .flightPicker(let plan, more: let more)?:
                showFlight(plan, more: more)
                speak(voice) { AudioSession.release() }
                return
            case .flightGo(let tickets)?:
                if !tickets, let kept = flightKept, kept.searched, !kept.anywhere, let next = brain.flight(kept)?.next.first(where: { $0.main }) {
                    flight = kept          // "好" after Google answers the question on screen: hotels, then the rest
                    phase = .idle
                    openNext(next)
                } else if let kept = flightKept, brain.flight(kept)?.url.isEmpty == false {
                    flight = kept
                    searchFlights()
                } else {
                    showFlight(FlightPlan(), more: true)          // not all chosen yet: ask the next thing
                    speak(voice) { AudioSession.release() }
                }
                return
            case .pauseTimers(let ids)?:
                ids.forEach { actions.pauseTimer($0) }
            case .resumeTimers(let ids)?:
                ids.forEach { actions.resumeTimer($0) }
            case .abilities?:
                abilitiesOpen = true
                if tapped {                             // she pressed for the list: she's reading it, so he stays quiet
                    phase = .idle
                    AudioSession.release()
                    return
                }
            case .sayAgain?:
                break                                   // answered before this
            case .addTask(title: let title, due: let due, hasTime: let hasTime, repeats: let repeats, foreign: let foreign)?:
                var name = title
                if foreign, let chinese = await translator.translate([title], toEnglish: false, patience: 4, mayDownload: false)?.first, !chinese.isEmpty { name = chinese }
                lastTask = try await actions.addTask(title: name, due: due, hasTime: hasTime, repeats: repeats)
                if due != nil && hasTime { thumbsUp = Date() }          // a day without a time gets it when she answers "what time?"
            case .scheduleTask(due: let due, repeats: let repeats)?:
                let untimed = !actions.taskHasTime(id: lastTask ?? "")
                try await actions.changeTask(id: lastTask ?? "", title: nil, due: due, repeats: repeats)
                if untimed { thumbsUp = Date() }          // her answer to "when?" or "what time?" makes it a reminder; a new time for one is a change
            case .taskTime?:
                await openTaskTime()
            case .renameTask(let title)?:
                try actions.renameTask(id: lastTask ?? "", title: title)
            case .contacts?, .findPlaces?:
                break                                   // done in think()
            case .hear?:
                speak(reply.say) { self.hearThem() }
                return
            case .finishTask(id: let id)?:
                try actions.finishTask(id: id)
                cheered = Date()
            case .deleteTask(id: let id)?:
                try actions.deleteTask(id: id)
            case .deleteTasks(ids: let ids)?:
                for id in ids { try actions.deleteTask(id: id) }
            case .open(let url, recent: let title)?:
                if let title, plansTrip(url), await tellWay(url, title: title, visit: thisVisit) { break }      // he says the way himself
                if let title { store.remember(title: title, url: url.absoluteString) }
                guard visit == thisVisit else { return }
                noteCall(url)
                if let back = wayBack(from: url) {
                    voice += back.said
                    say += back.shown
                }
                speak(voice) { Task { await self.openApp(url) } }
                return
            case .time(place: let place)?:
                await tellTime(place, visit: thisVisit)
            case .textSize(let by)?:
                store.textSize = min(2, max(0, store.textSize + by))
            case .camera(let album)?:
                phase = .idle
                openCamera(album: album)
                return
            case .sayInEnglish(let words, once: let once)?:
                await tellThem(words, once: once, visit: thisVisit)
                return
            case .openClock?:
                speak(reply.say) { Task { await self.openClock() } }
                return
            case .medicine(open: let screen, draft: let form)?:
                let words = reply.say
                switch screen {
                case "edit": editMedicine(form ?? MedReminder())
                case "log": showMedicine(.log)
                case "took":
                    tookIt()
                    return
                default: showMedicine(.list)
                }
                speak(words) { AudioSession.release() }
                return
            case .bus(line: let line, near: let near, after: let after, other: let other)?:
                await tellBus(line, near: near, after: after, other: other, visit: thisVisit)
            case .subway(let lines, when: let when)?:
                await tellSubway(lines, when: when, visit: thisVisit)
            case .money(amount: let amount, from: let from, to: let to)?:
                await tellMoney(amount, from: from, to: to, visit: thisVisit)
            case .rates?:
                await tellRates(visit: thisVisit)
            case .amount?:
                break                                   // done above, over the table
            case .goAhead?:
                break
            case .shopping(dish: let dish, items: let items)?:
                shopping = items.map { ShopItem(name: $0) }
                buttons = [ReplyButton(label: "▶ 看做法", text: "YouTube " + dish.traditional + " 做法", english: "How to cook it")]
                pose = "GoatChef"
                speak(voice) { AudioSession.release() }
                return
            case .saveShopping?:
                break                         // answered before this, in respond
            case .saveRecipe(dish: let dish)?:
                if keepRecipe(dish) { buttons = [ReplyButton(label: "📋 我的食谱", text: "我嘅食譜", english: "My recipes")] }
            case .recipes?:
                openRecipes()
            case .moon(year: let year, month: let month, day: let day, want: let want)?:
                var page = brain.moonMonth(year, month)
                page?.chosen = day
                page?.want = want
                moon = page
            case .keepPlace(name: let name, address: let address)?:
                store.keepPlace(name, address)
            case .newContact(name: let name, phone: let phone)?:
                speak(voice) { self.phase = .idle; AudioSession.release(); self.actions.addContact(name: name, phone: phone) }
            case .pickContact(name: let name, mode: let mode, call: let call)?:
                speak(voice) { if call { self.pickPhone(for: name) } else { self.pickContact(for: name, mode: mode) } }
                return
            case .city(add: let add, let question)?:
                await changeCity(question, add: add, visit: thisVisit)
            case .weather(let question)?:
                await tellWeather(question, visit: thisVisit)
            case .steps(day: let day)?:
                await tellSteps(day: day, visit: thisVisit)
            case .guide(let id)?:
                GuideStore.shared.open(id)
            case .guides?:
                GuideStore.shared.openList()
            case nil:
                break
            }
        } catch {
            guard visit == thisVisit else { return }
            pending = nil
            couldNot("做唔到，冇改到任何嘢。", "做不到，什麼都沒有改。", en: "Failed: \(error). Check permissions in Settings.")
        }

        guard visit == thisVisit else { return }
        refreshHome()
        let isSteps = Pending(pending)?.kind == .steps
        // "How do you want to translate?": she chooses first, so the microphone waits for her press.
        var asksHow = false
        if case .none = reply.action, Pending(pending)?.kind == .say { asksHow = true }
        speak(voice) {
            // It asked her something, so listen for the answer without another press.
            // The first time he didn't understand, he listens again too.
            let again = !reply.understood && spoken && self.misses == 1
            if (self.pending != nil && !isSteps && !asksHow && !self.quietly) || again { self.listen(answering: true) } else { AudioSession.release() }
        }
    }

    /// Q5 is not Q58, but Q44 is Q44-SBS.
    func sameLine(_ one: String, _ other: String) -> Bool {
        func plain(_ line: String) -> String { (line.uppercased().components(separatedBy: "-").first ?? line).replacingOccurrences(of: "+", with: "") }
        return plain(one) == plain(other)
    }

    func context() async -> [String: Any] {
        await actions.readPeople()
        let seesContacts = await actions.answer(for: .contacts)
        var c: [String: Any] = [
            "now": Date().timeIntervalSince1970 * 1000,
            "home": store.homeAddress,
            "busStop": store.busReady,
            "busServer": store.busServerReady,
            "meds": true,
            "people": knownPeople,
            "noAddress": actions.withoutAddress,
            "phones": knownPhones,
            "recentCalls": store.called.prefix(3).map { ["names": [$0.name], "phone": $0.phone] as [String: Any] },
            "canFind": true,
            "askWhere": false,          // no more "a video, or Google?": a plain Google search, and YouTube only when she asks for a video or how-to
            "contacts": seesContacts == .yes ? "yes" : seesContacts == .notAsked ? "ask" : "no",
            "translate": true,
            "textSize": store.textSize,
            "misses": misses,
            "smart": store.smart,
            "assist": assistOn,
            "subwayLines": store.subwayLines,
            "doses": store.doses(on: Date()).map { dose -> [String: Any] in
                ["min": dose.minutes, "took": dose.record?.took ?? [], "skipped": dose.record?.skipped ?? [], "left": dose.left.map { $0.name }]
            },
            "dialect": store.mandarin ? "mandarin" : "cantonese",
            "english": store.britishEnglish ? "uk" : "us",
            "tasks": await actions.openTasks(),
            "alarms": store.alarms.map { alarm -> [String: Any] in
                var a: [String: Any] = ["id": alarm.id.uuidString, "label": alarm.label]
                if let timer = alarm.timer { a["timer"] = timer }
                if alarm.pausedLeft != nil { a["paused"] = true }
                if let skips = alarm.skips { a["skips"] = skips.map { $0.timeIntervalSince1970 * 1000 } }
                if let at = alarm.pausedLeft.map({ Date().addingTimeInterval($0) }) ?? alarm.at {
                    a["at"] = at.timeIntervalSince1970 * 1000
                } else {
                    a["hour"] = alarm.hour
                    a["minute"] = alarm.minute
                    a["weekdays"] = alarm.weekdays
                }
                return a
            },
            "recents": store.recents.map { ["id": $0.id.uuidString, "title": $0.title, "url": $0.url] },
            "done": store.done.prefix(3).map { ["kind": $0.kind.rawValue, "title": $0.title] },
            "howtos": (store.howTos + store.sharedHowTos + (((store.howTos + store.sharedHowTos).contains { $0.title == HowTo.douDou.title }) ? [] : [HowTo.douDou])).map { h -> [String: Any] in
                ["id": h.id.uuidString, "title": h.title, "keywords": h.keywordList, "steps": h.stepList]
            } + GuideStore.shared.forRules          // 做法 photo guides: a trigger word opens the guide
        ]
        if let pending { c["pending"] = pending }
        if let topic { c["topic"] = topic }
        if !rateRows.isEmpty { c["rates"] = true }          // an amount alone now means dollars for the table
        if let trip { c["trip"] = ["steps": trip.steps.map { $0.say }, "shows": trip.steps.map { $0.show }] as [String: Any] }
        if let lastAlarm, Date().timeIntervalSince(lastAlarm.at) < 120 { c["last"] = lastAlarm.id.uuidString }
        if let lastBus, Date().timeIntervalSince(lastBus.at) < 900 { c["lastBus"] = ["line": lastBus.line, "near": lastBus.near] as [String: Any] }
        return c
    }
}

extension Assistant {
    /// The note in a few words for the AI, while it is still fresh. No numbers or names beyond the subject itself.
    func about(_ note: [String: Any]?) -> String {
        guard let note, let kind = note["of"] as? String, let at = note["at"] as? Double,
              Date().timeIntervalSince1970 * 1000 - at < 600_000 else { return "" }
        let trip = note["f"] as? [String: Any] ?? [:]
        let parts: [String?]
        switch kind {
        case "trip":          // the month only: a full date looks like a long number, which stays on the phone
            let day = (trip["depart"] ?? trip["ym"]) as? String ?? ""
            let month = day.split(separator: "-").dropFirst().first.flatMap { Int($0) }
            parts = ["a trip", trip["to"] as? String, month.map { "in \($0)月" }]
        case "meal": parts = ["cooking", note["dish"] as? String]
        case "weather": parts = ["the weather", note["place"] as? String]
        case "place": parts = ["a place", note["name"] as? String]
        case "money": parts = ["changing money", note["from"] as? String, note["to"] as? String]
        default: parts = []
        }
        return parts.compactMap { $0 }.filter { !$0.isEmpty }.joined(separator: ", ")
    }

    /// The last few lines of the conversation for the AI, newest last. Private or name-bearing lines never leave the phone.
    func recentLines(except now: [String]) -> [String] {
        var lines: [String] = []
        var recent = Array(aiLog.suffix(3))
        if !say.isEmpty, recent.last?.his != say { recent.append(ChatTurn(hers: saidBefore, his: say)) }          // the answer on screen is not kept yet
        for turn in recent {
            if !turn.hers.isEmpty { lines.append("Her: " + turn.hers) }
            if !turn.his.isEmpty { lines.append("DouDou: " + turn.his) }
        }
        return lines.filter { !Actions.isPrivate($0) && !actions.namesSomeone($0) && !now.contains($0) }.suffix(6).map { String($0.prefix(120)) }
    }
}
