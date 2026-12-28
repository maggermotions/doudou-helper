import SwiftUI
import Translation
import UIKit
import UserNotifications
import WebKit

/// The numbers on a weather card.
struct WeatherCard {
    let now: String
    let range: String
    let place: String
    let icon: String
    var falling = ""           // rain or snow behind him
    let hours: [HourRow]
    let app: URL?              // the same place in Apple's Weather app
    let lat: Double?
    let lon: Double?
    let day: Int               // 0 today, 1 tomorrow …
    let asked: String          // the place as she said it (empty: here), for "tomorrow?"

    init(_ facts: [String: Any], icon: String, hours: [HourRow]) {
        self.hours = hours
        day = (facts["day"] as? NSNumber)?.intValue ?? 0
        asked = facts["place"] as? String ?? ""
        lat = (facts["lat"] as? NSNumber)?.doubleValue
        lon = (facts["lon"] as? NSNumber)?.doubleValue
        func degrees(_ key: String) -> String { String(Int(((facts[key] as? NSNumber)?.doubleValue ?? 0).rounded())) }
        let unit = facts["unit"] as? String == "C" ? "°C" : "°F", today = (facts["day"] as? NSNumber)?.intValue == 0
        now = degrees(today ? "temp" : "hi") + unit
        range = degrees("lo") + "–" + degrees("hi") + unit
        place = facts["placeEn"] as? String ?? ""
        self.icon = icon
        var link = URLComponents()
        link.scheme = "weather"
        link.host = ""
        link.queryItems = [
            URLQueryItem(name: "city", value: place.components(separatedBy: ",").first ?? place),
            URLQueryItem(name: "lat", value: String((facts["lat"] as? NSNumber)?.doubleValue ?? 0)),
            URLQueryItem(name: "lng", value: String((facts["lon"] as? NSNumber)?.doubleValue ?? 0))
        ]
        app = link.url
    }
}

/// One of her cities under the weather answer.
struct CityWeather: Identifiable {
    let city: City
    var temp = "…"
    var icon = "cloud.fill"
    var id: UUID { city.id }
}

/// What was said earlier in this conversation, shown small above the answer.
struct ChatTurn: Identifiable {
    let id = UUID()
    let hers: String
    let his: String
}

/// Runs one conversation: listen, think, do, speak, and listen again if it asked a question.
@MainActor
final class Assistant: ObservableObject {
    static let shared = Assistant()

    enum Phase { case idle, listening, thinking, speaking }

    @Published var phase: Phase = .idle
    @Published var needsTap = true     // must she press again to finish?
    @Published var reminding = false   // DouDou is asking whether she's finished
    @Published var heard = ""
    @Published var tapped = false      // she pressed something, so there are no words of hers to show
    @Published var say = ""            // on screen
    @Published var english = ""
    @Published var buttons: [ReplyButton] = []
    @Published var weather: WeatherCard?       // shown under the answer
    @Published var homeWeather: WeatherCard?   // shown on the home screen
    @Published var steps: StepsCard?           // her steps from the Health app
    @Published var buses: [BusTime] = []       // shown under the answer
    @Published var nearStops: [BusStop] = []   // the stops around her
    @Published var homeBus: BusTime?           // shown on the home screen
    @Published var taskCount = 0
    @Published var turns: [ChatTurn] = []      // earlier in this conversation
    @Published var saidBefore = ""             // her words that led to the answer on screen
    @Published var followUp = false            // she is answering him: his question stays in view
    @Published var replied = false             // his answer is on screen, even if he is still fetching something
    @Published var openingMicrophone = false   // she shouldn't talk yet
    @Published var savingTask = false
    @Published var taskProblem = ""            // why the form couldn't be saved
    @Published var listOpen = false            // her to-do list is on screen
    @Published var todos: [TodoItem] = []
    @Published var taskForm: TaskDraft?                   // one thing to do, with its date and time
    var lastTask: String?                         // the one she just had written down
    @Published var todosHidden = false         // Reminders isn't allowed
    enum MedScreen { case list, log, edit, dose }
    @Published var medScreen: MedScreen?       // her medicine, when it's on screen
    @Published var draft: MedReminder?                      // the reminder being written
    @Published var draftSaid = ""              // what she said to fill it in
    @Published var draftProblem = ""           // what is still missing
    @Published var dose: Dose?                 // the dose she is answering
    @Published var cheered: Date?              // when she last finished something: he hops
    @Published var thumbsUp: Date?             // when she last made a new alarm or reminder: a thumbs up
    @Published var pose = ""                   // his picture for this answer; empty means just his face

    @Published var subway: [SubwayAlert] = []  // changes on her lines
    @Published var shopping: [ShopItem] = []   // what a dish needs
    @Published var cityWeather: [CityWeather] = []
    @Published var cameraOpen = false { didSet { keepAwake() } }
    @Published var albumFirst = false          // she said "choose a photo": the picker opens with the camera screen
    @Published var shot: PhotoShot?            // the photo on the camera screen; nil while the camera is live
    var lastShot: PhotoShot?                   // the one "last photo" and "see photo" bring back
    @Published var web: WebPage? {      // Google or YouTube, inside the app
        didSet {
            if oldValue !== web { oldValue?.quiet() }
            if web != nil { pageBefore = nil }
            keepAwake()
        }
    }
    var pageBefore: WebPage?            // the page she was on when she asked him something else: one press brings it back
    var lastAnswer: (voice: String, show: String, en: String, at: Date)?      // for "say that again"
    // The screen stays on while she reads a menu or talks with someone.
    @Published var photo: PhotoPage? { didSet { keepAwake() } }            // what she took a picture of, in Chinese
    @Published var interpreted: Interpreted? { didSet { keepAwake() } }    // one sentence between her and someone who speaks English
    @Published var hearingEnglish = false      // it's the other person's turn to speak
    @Published var typing = false              // too loud to talk: she writes it instead
    @Published var typingEnglish = false       // the other person is writing
    @Published var off: [String] = []          // permissions without which her reminders can't reach her

    let translator = Translator()
    let micLevel = MicLevel()
    let actions = Actions()
    let store = Store.shared
    let brain = Brain()
    let listener = Listener()
    let speaker = Speaker()
    var lastTrouble: (words: String, at: Date)?
    var misses = 0                                         // times in a row he didn't understand her
    var lastBus: (line: String, near: Bool, at: Date)?      // for "and the one after?"
    var pending: [String: Any]? { didSet { translating = Pending(pending)?.kind == .say } }   // what he is waiting to hear
    @Published var translating = false        // everything she says is put into English, until she presses Back
    var pendingSince = Date()
    var listenWhenOpen = false
    var askedByApp = false
    var nudged = false                      // she pressed while he was already listening
    var leftAt: Date?
    var lastAlarm: (id: UUID, at: Date)?    // for "no, eight" right after it was set
    var waitingForClock = false
    var visit = 0                          // goes up when she presses Back, so a late answer is dropped
    var clockDoneWords: String?
    var clockTrial: [SavedAlarm]?                 // his own alarm, kept until Apple's Clock says it has one
    @Published var marked = false              // the family said this answer was wrong
    var speech = 0                          // which sentence he is on, so an old one can't trigger anything
    var afterSpeech: (@MainActor () -> Void)?
    var homeWeatherFrom = Date.distantPast
    var homeWeatherFor = ""
    var voice = ""                          // the same reply, the way he says it

    init() {
        listener.onPartial = { [weak self] text in
            MainActor.assumeIsolated {
                self?.heard = text
                self?.reminding = false
            }
        }
        listener.onFinish = { [weak self] text in
            MainActor.assumeIsolated { self?.finishedListening(text) }
        }
        let bars = micLevel
        listener.onLoudness = { loud in
            Task { @MainActor in bars.hear(CGFloat(loud)) }
        }
        listener.onForgotten = { [weak self] in
            MainActor.assumeIsolated { self?.remindHerToTap() }
        }
    }

    /// Back: stop everything and show the home screen. Works at any moment, also while he talks or listens.
    func goHome() {
        cameFromList = false
        beginTurn()
        speaker.stop()
        pending = nil
        reminding = false
        heard = ""
        assistLeft = 0          // Back ends the AI's extra help
        tourWaiting = false     // a stale "move on" must not push the guide ahead later
        aiLog = []
        show("", en: "")
        phase = .idle
        AudioSession.release()
        refreshHome()
    }

    func keepAwake() { UIApplication.shared.isIdleTimerDisabled = photo != nil || cameraOpen || interpreted != nil || web != nil }

    /// Moves what's on screen up into the conversation, before the next answer takes its place.
    var helperRests = Date.distantPast
    /// She said she is lost, or that he got it wrong. For her next few sentences the AI also reads the last lines of the conversation.
    var assistLeft = 0
    var assistUntil = Date.distantPast
    var assistOn: Bool { assistLeft > 0 && Date() < assistUntil }
    var aiLog: [ChatTurn] = []                  // the last lines for the AI; a cleared screen does not empty it, Back does
    var placesFound: [String: [[String: Any]]] = [:]      // what the map found for the words in hand

    func keepTurn() {
        if let line = interpreted {
            turns.append(ChatTurn(hers: line.hers ? line.chinese : "", his: line.hers ? line.english : "对方说：" + line.chinese))
        } else if !say.isEmpty {
            turns.append(ChatTurn(hers: saidBefore, his: say))
            aiLog.append(ChatTurn(hers: saidBefore, his: say))
            if aiLog.count > 6 { aiLog.removeFirst() }
        }
        if turns.count > 8 { turns.removeFirst() }
    }

    /// Something new starts: whatever was still listening or on its way for the last thing is dropped.
    func beginTurn() {
        visit += 1
        openingMicrophone = false
        hearingEnglish = false
        typing = false
        web?.quiet()                  // he can't hear her over a video
        listener.cancel()
        translator.cancel()
    }

    /// The speaker button: he still listens and writes his answers, but stays silent.
    func toggleMute() {
        store.muted.toggle()
        if store.muted && phase == .speaking {
            speaker.stop()
            finishedSpeaking(speech)
        }
    }

    /// She opened this from the list of what he can do, so Back returns to the list, not home.
    var cameFromList = false

    func fromList(_ open: () -> Void) {
        cameFromList = true
        open()
    }

    func backToList() {
        cameFromList = false
        beginTurn()
        speaker.stop()
        pending = nil
        web = nil
        pageBefore = nil
        phase = .idle
        run("你識做咩", shown: "都都会做什么？")
    }

    /// The video or recipe she was looking at, where she left it.

    func backToPage() {
        guard let page = pageBefore else { return }
        beginTurn()
        speaker.stop()
        pending = nil
        phase = .idle
        web = page
        AudioSession.release()
    }

    /// His last answer once more. After "I didn't catch that", she is the one who says it again.
    func repeatLast() {
        if misses > 0 { return listen() }
        guard let last = lastAnswer, Date().timeIntervalSince(last.at) < 1800 else {
            tell("我頭先未講過嘢。撳一下,話我知你想做咩。", "我剛才還沒說過話。按一下，告訴我你想做什麼。", en: "He hasn't said anything yet.")
            return speak(voice) { AudioSession.release() }
        }
        if say.isEmpty { show(last.show, en: last.en) }
        replied = true
        followUp = false
        let waiting = pending != nil && Pending(pending)?.kind != .steps && !quietly
        speak(last.voice) { if waiting { self.listen(answering: true) } else { AudioSession.release() } }
    }

    /// He left something open but isn't waiting for an answer.
    var quietly: Bool { Pending(pending)?.bool("quiet") ?? false }

    /// Back: one step, so a form or the 7-day record returns to her medicine list.
    func goBack() {
        if photo?.kind == .label, lastShot != nil, phase != .listening, phase != .thinking {       // one step back: the camera
            openCamera()
        } else if let web, phase != .listening, phase != .thinking {
            if web.view.canGoBack { web.view.goBack() } else if flight != nil { self.web = nil } else if cameFromList { backToList() } else { goHome() }
        } else if pageBefore != nil, phase != .listening, phase != .thinking {
            backToPage()
        } else if taskForm != nil, phase != .listening, phase != .thinking {
            taskForm = nil
        } else if alarmAsked != nil, phase != .listening, phase != .thinking {
            showList()
        } else if medScreen == .edit, phase == .listening || phase == .thinking {       // only stop listening
            beginTurn()
            phase = .idle
            AudioSession.release()
        } else if medScreen == .edit || medScreen == .log {
            speaker.stop()
            phase = .idle
            showMedicine(.list)
        } else if cameFromList && !abilitiesOpen {
            backToList()
        } else {
            goHome()
        }
    }

    /// Keeps the numbers on the home buttons up to date.
    func refreshHome() {
        Task {
            off = await actions.whatIsOff()
            taskCount = await actions.openTasks().count
            if store.busReady {
                let coming = try? await actions.buses()
                homeBus = coming?.first
            } else {
                homeBus = nil
            }
            let setting = store.homeAddress + (store.celsius ? "C" : "F")
            guard setting != homeWeatherFor || Date().timeIntervalSince(homeWeatherFrom) > 1800 else { return }
            guard let facts = try? await actions.weather(WeatherQuestion()), let words = brain.weather(facts) else { return }
            homeWeather = WeatherCard(facts, icon: words.icon, hours: words.hours)
            homeWeatherFor = setting
            homeWeatherFrom = Date()
        }
    }

    /// Stop reading the old list aloud once she changes it.
    func hush() {
        guard phase == .speaking else { return }
        speaker.stop()
        finishedSpeaking(speech)
    }

    /// A row on the home screen: the same place or search again, without asking.
    func again(_ recent: Recent) {
        guard let url = URL(string: recent.url) else { return }
        beginTurn()
        pending = nil
        tapped = true
        heard = recent.title
        let title = store.recents.first { $0.url == recent.url }?.title ?? recent.title
        if plansTrip(url) {
            phase = .thinking
            replied = false
            let thisVisit = visit
            Task {
                let told = await tellWay(url, title: title, visit: thisVisit)
                guard visit == thisVisit else { return }
                if told { speak(voice) { AudioSession.release() } } else { openOnceMore(url, title) }
            }
        } else {
            openOnceMore(url, title)
        }
    }

    private func openOnceMore(_ url: URL, _ title: String) {
        store.remember(title: title, url: url.absoluteString)
        tell("好，再開多次。", "好，再打開一次。", en: "Opening again: \(title).")
        if let back = wayBack(from: url) {
            voice += back.said
            say += back.shown
        }
        speak(voice) { Task { await self.openApp(url) } }
    }

    /// One of the last things he did, pressed. Places and videos open again; the rest only shows where it is, so nothing is ever added twice.
    func again(_ item: Done) {
        switch item.kind {
        case .opened: again(Recent(title: item.title, url: item.ref))
        case .wrote, .finished: run("睇清單", shown: "看清单")
        case .alarm: run("我有咩鬧鐘", shown: "看闹钟")
        case .timer: run("計時", shown: "计时")
        case .saved: showSaved()
        }
    }

    func appBecameActive() {
        // Back after a while: an old question is no longer waiting for an answer.
        if let leftAt, medScreen == nil, taskForm == nil, !say.isEmpty || photo != nil, !waitingForClock, flight?.searched != true {          // her trip stays until Back
            let away = Date().timeIntervalSince(leftAt), steps = Pending(pending)?.kind == .steps
            if steps ? away > 10800 : away > (photo != nil || web != nil || pageBefore != nil ? 600 : 180) { goHome() }
        }
        leftAt = nil
        if tourStep != nil { sayTourStep() }          // back from another app: the guide says its step again
        TaskRepeat.lunar = brain.lunarDays(420)
        actions.syncTimers()
        actions.watchTimers()
        Task { _ = await actions.usdRates() }          // once a day, so money works later with no internet
        Task {
            await actions.restoreAlarms()
            await actions.readPeople(now: true)
            _ = await loadHowTos()
        }
        if listOpen { reloadList() }
        refreshHome()
        store.dropPastAlarms()
        store.dropOldHistory()
        if !store.medicines.isEmpty { actions.scheduleMedicines() }
        actions.scheduleTasks()
        checkClock()
        if listenWhenOpen {
            listenWhenOpen = false
            bigButton()
        }
    }

    func appLeft() {
        tourWaiting = false          // the guide must not move on by itself while she is away
        listener.cancel()
        speaker.stop()
        if phase != .thinking || openingMicrophone { phase = .idle }
        openingMicrophone = false
        leftAt = Date()
        if pending == nil && flight == nil && medScreen != .edit && photo == nil && web == nil && pageBefore == nil {            // nothing left to answer: start from the home screen next time
            heard = ""
            show("", en: "")
        }
        AudioSession.release()
    }

    func opened(_ url: URL) {
        if url.isFileURL {                       // a 做法 guide sent from another phone (AirDrop, Files, Messages)
            if url.pathExtension.lowercased() == "doudouguide" { GuideStore.shared.receive(url) }
            return
        }
        switch url.host {
        case "talk": physicalButtonPressed()
        case "clock-ok":
            if let trial = clockTrial {                  // Clock has it now: not two
                actions.cancelAlarms(trial.map { $0.id })
                actions.noteDone(trial)
            }
            thumbsUp = Date()                        // only a new alarm goes through Clock
            clockTrial = nil
            waitingForClock = false
            speak(clockDoneWords ?? spoken("較好喇。", "設好了。"))
        case "clock-failed": clockFailed()
        default: break
        }
    }

    // MARK: Doing

    /// A button or a typed sentence. `shown` is what appears in her bubble, if the wording differs.
    func run(_ text: String, shown: String? = nil) {
        guard phase != .thinking else { return }      // a second tap on the same button
        if text == "#listen" { return listen() }        // "let me say it again"
        if text == "#page" { return backToPage() }
        if text == "#photo" { return seePhoto() }
        if text == "#map" { return openTripMap() }
        if text == "#way" { return anotherWay() }
        if text.hasPrefix("#qr "), let link = URL(string: String(text.dropFirst(4))) {     // the page a QR code pointed to, after she said yes
            beginTurn()
            speaker.stop()
            web = WebPage(link, zoom: [1.0, 1.15, 1.3][min(2, max(0, store.textSize))])     // inside the app, with Back
            AudioSession.release()
            return
        }
        beginTurn()
        speaker.stop()
        tapped = true
        replied = false
        followUp = pending != nil && !say.isEmpty && medScreen == nil && !listOpen
        heard = shown ?? text
        phase = .thinking
        Task { await respond(to: text) }
    }

    // MARK: The lunar calendar

    @Published var moon: MoonMonth?
    var todayMoon: (day: String, words: String) = ("", "")

    /// Said before another app opens over this one. iPhone puts the way back in the top left corner.
    func wayBack(from url: URL) -> (said: String, shown: String)? {
        let host = url.host ?? ""
        guard !WebPage.belongsHere(url), url.path.hasPrefix("/maps") || host.hasPrefix("maps.") || host == "m.uber.com" || url.scheme == "transit" else { return nil }
        return (spoken("想返嚟，撳左上角。", "想回來，按左上角。"), "想回来，按左上角的「咩都得」。")
    }

    // MARK: Recipes she keeps

    @Published var recipesOpen = false
    var trip: Trip?                            // the way she is on; see Assistant+Trips.swift
    var tripFacts: [String: Any] = [:]
    var tripChoice = 0
    var tripsRest = Date.distantPast           // until then the map does it
    @Published var tripStep: Int?              // the step on screen
    @Published var alarmAsked: String?         // the wheels for an alarm, and what she said for it
    @Published var flight: FlightPlan?         // the plane ticket card
    var flightKept: FlightPlan? {              // what she chose, so what she says next adds to it
        didSet { if let plan = flightKept, !plan.to.isEmpty { topic = plan.topic } }
    }
    /// What she was just talking about, for follow-ups. The rules let it go after ten minutes, or when she says 算喇.
    /// Kept on the phone, so Back and closing the app don't lose it.
    var topic: [String: Any]? = Assistant.keptTopic() {
        didSet {
            if let topic, let data = try? JSONSerialization.data(withJSONObject: topic) {
                UserDefaults.standard.set(data, forKey: "topic")
            } else {
                UserDefaults.standard.removeObject(forKey: "topic")
            }
        }
    }
    static func keptTopic() -> [String: Any]? {
        guard let data = UserDefaults.standard.data(forKey: "topic") else { return nil }
        return (try? JSONSerialization.jsonObject(with: data)) as? [String: Any]
    }
    @Published var alarmEditing: SavedAlarm?   // the alarm those wheels change, if she is changing one
    @Published var undoOffer: UndoOffer?       // what she just deleted, for ten seconds
    @Published var timerOpen = false           // the wheels for setting a timer
    @Published var calculatorOpen = false      // the calculator
    @Published var rateRows: [RateRow] = []    // the currency screen: the four default rates, or the one she named
    @Published var rateAmount: Double = 1      // the US dollars she asked about
    @Published var torchOn = false             // the flashlight: a strip at the top turns it off from anywhere
    @Published var tool: PhoneTool?            // magnifier, QR scanner or photos, over everything
    @Published var messageDraft: MessageDraft? // a text she is about to send
    @Published var abilitiesOpen = false       // the list of everything he can do
    @Published var aiNote = false              // the AI is helping right now: a small note says so
    var tourTarget: TourTarget? { tourStep.flatMap { Tour.steps.indices.contains($0) ? Tour.steps[$0].target : nil } }
    /// What the page should scroll to so the guide's subject is in view.
    var tourScrollTarget: String? {
        switch tourTarget { case .list?: return "tourList"; case .tiles?: return "tourTiles"; default: return nil }
    }
    @Published var tourStep: Int?              // the first-time guide: which step she is on, nil when it is not running
    var tourStarting = false
    var tourWaiting = false                    // she did the step; it moves on when he stops talking

    func openApp(_ url: URL) async {
        if WebPage.belongsHere(url) {
            // Asked in Chinese: Google's own words in Chinese too.
            var link = URLComponents(url: url, resolvingAgainstBaseURL: false)
            if url.path.hasPrefix("/search"), let words = link?.queryItems?.first(where: { $0.name == "q" })?.value, words.range(of: "\\p{Han}", options: .regularExpression) != nil {
                link?.queryItems?.append(URLQueryItem(name: "hl", value: "zh-CN"))
            }
            web = WebPage(link?.url ?? url, zoom: [1.0, 1.15, 1.3][min(2, max(0, store.textSize))])
            AudioSession.release()
            return
        }
        if let transit = actions.transitLink(for: url), await UIApplication.shared.open(transit) { return }      // false if it isn't installed
        let link = url.host == "m.uber.com" ? await actions.uberLink(for: url) : actions.mapLink(for: url)
        let ok = await UIApplication.shared.open(link)
        if !ok {
            store.forgetDone([url.absoluteString])
            speak(spoken("開唔到。再試多次啦。", "打不開。請再試一次。"))
        }
    }

    func show(_ words: String, en: String, buttons new: [ReplyButton] = []) {
        rateRows = []
        say = words
        english = en
        marked = false
        followUp = false
        replied = !words.isEmpty
        if words.isEmpty {
            aiNote = assistOn && store.smart          // a cleared screen does not end the AI's help
            turns = []
            saidBefore = ""
        }
        if let web { pageBefore = web }          // kept for one press, until she goes home or opens another
        if words.isEmpty { pageBefore = nil }
        buttons = new
        if let page = pageBefore { buttons.append(ReplyButton(label: page.youtube ? "↩️ 返回影片" : "↩️ 返回网页", text: "#page", english: page.youtube ? "Back to the video" : "Back to the page")) }
        weather = nil
        steps = nil
        buses = []
        nearStops = []
        recipesOpen = false
        abilitiesOpen = false
        timerOpen = false
        calculatorOpen = false
        alarmAsked = nil
        alarmEditing = nil
        flight = nil
        tripStep = nil
        moon = nil
        listOpen = false
        taskForm = nil
        medScreen = nil
        draft = nil
        draftSaid = ""
        draftProblem = ""
        dose = nil
        pose = ""
        photo = nil
        web = nil
        interpreted = nil
        subway = []
        shopping = []
        cityWeather = []
    }

    /// A message of the app's own: written Chinese on screen, her language out loud.
    /// He couldn't do it, so she is asked to try again. Only when the very same thing fails twice in a row does he
    /// mention the settings; the English line always says what's wrong.
    func couldNot(_ cantonese: String, _ mandarin: String, en: String, settings: Bool = true) {
        let again = lastTrouble.map { $0.words == cantonese && Date().timeIntervalSince($0.at) < 600 } ?? false
        lastTrouble = (words: cantonese, at: Date())
        if !settings {
            // A service that can't be reached right now: nothing she can do but wait a little.
            tell(cantonese + "請你等陣再試。", mandarin + "請晚一點再試。", en: en)
        } else if again {
            tell(cantonese + "試咗兩次都唔得，可能係設定有問題。", mandarin + "試了兩次都不行，可能是設定有問題。", en: en)
        } else {
            tell(cantonese + "再試多次啦。", mandarin + "請再試一次。", en: en)
        }
        pose = "GoatSorry"
    }

    func tell(_ cantonese: String, _ mandarin: String, en: String) {
        show(mandarin, en: en)
        voice = spoken(cantonese, mandarin)
    }

    func useHisVoice() {
        speaker.language = store.mandarin ? "zh-CN" : "zh-HK"
        speaker.chosenVoice = store.voiceID
    }

    /// For trying out voices in Family settings.
    func sayHello() {
        listener.cancel()
        speak(spoken("你好呀，我係都都。今日想叫我做咩呀？", "你好，我是都都。今天想讓我做什麼呢？"), evenIfMuted: true)
    }

    func speak(_ words: String, evenIfMuted: Bool = false, inEnglish: Bool = false, then next: (@MainActor () -> Void)? = nil) {
        if !say.isEmpty && !inEnglish && words == voice { lastAnswer = (words, say, english, Date()) }
        phase = .speaking
        speech += 1
        afterSpeech = next
        let this = speech
        if words.isEmpty || (store.muted && !evenIfMuted) {      // nothing to say: a screen that is only for reading
            speaker.stop()
            Task {
                if next != nil { try? await Task.sleep(for: .seconds(1.2)) }      // time to read it
                finishedSpeaking(this)
            }
            return
        }
        useHisVoice()
        speaker.say(words, inEnglish: inEnglish) { [weak self] in
            MainActor.assumeIsolated { self?.finishedSpeaking(this) }
        }
    }

    func finishedSpeaking(_ which: Int) {
        guard which == speech, phase == .speaking else { return }
        phase = .idle
        if tourWaiting {                      // the guide moves on first: no follow-up question or listening in between
            afterSpeech = nil
            nextTourStep()
            return
        }
        let next = afterSpeech
        afterSpeech = nil
        next?()
    }

}
