import SwiftUI

/// What she has chosen so far for a plane trip. Nil or empty: not asked yet. The words are the rules' own (traditional).
struct FlightPlan: Equatable {
    var to = ""
    var depart = ""          // yyyy-MM-dd
    var back = ""
    var month = ""           // yyyy-MM: she said a month and no day, so the calendar opens there
    var oneWay: Bool?
    var people: Int?
    var price: Int?          // US dollars for one ticket; 0 is no limit
    var sort = ""            // "cheap" or "best"
    var anywhere = false     // no place in mind: month and price, then Google's map
    var searched = false     // she has been to Google with this trip: the card shows the next steps
    var seen: [String] = []  // the next steps she has opened
    var region = ""          // "asia" or "europe" when she named one: where the price map opens; empty is the world

    var facts: [String: Any] {
        var facts: [String: Any] = ["to": to, "depart": depart, "back": back, "ym": month, "sort": sort, "oneWay": oneWay ?? false, "anywhere": anywhere,
                                    "searched": searched, "seen": seen, "region": region]
        if let people { facts["people"] = people }
        if let price { facts["price"] = price }
        return facts
    }

    /// The same choices as the note the rules keep for follow-ups: only what she has chosen.
    var topic: [String: Any] {
        var trip: [String: Any] = ["to": to]
        if !depart.isEmpty { trip["depart"] = depart }
        if !back.isEmpty { trip["back"] = back }
        if !month.isEmpty { trip["ym"] = month }
        if !sort.isEmpty { trip["sort"] = sort }
        if let oneWay { trip["oneWay"] = oneWay }
        if let people { trip["people"] = people }
        if let price { trip["price"] = price }
        return ["of": "trip", "f": trip, "at": Date().timeIntervalSince1970 * 1000]
    }

    /// What she just said, over what was already chosen.
    func adding(_ new: FlightPlan) -> FlightPlan {
        var plan = self
        if new != FlightPlan() { plan.searched = false }          // something changed: ask again before searching
        if !new.to.isEmpty, new.to != to { plan.seen = [] }
        if new.anywhere { plan.anywhere = true; plan.to = ""; plan.region = new.region }
        if !new.to.isEmpty {
            plan.to = new.to
            if plan.anywhere { plan.anywhere = false; plan.price = nil }      // that money was for looking around
        }
        if !new.month.isEmpty { plan.month = new.month; plan.depart = ""; plan.back = "" }
        if !new.depart.isEmpty { plan.depart = new.depart; plan.month = "" }
        if !new.back.isEmpty { plan.back = new.back; plan.oneWay = false }
        if let oneWay = new.oneWay { plan.oneWay = oneWay }
        if let people = new.people { plan.people = people }
        if let price = new.price { plan.price = price }
        if !new.sort.isEmpty { plan.sort = new.sort }
        if plan.anywhere, !plan.depart.isEmpty {          // the price map takes a month: a day she says picks its month
            plan.month = String(plan.depart.prefix(7))
            plan.depart = ""
            plan.back = ""
        }
        if !new.to.isEmpty, anywhere, searched { plan.searched = true }          // saying a place from the map is the same as tapping it
        // "三十一号返" means the first 31st after she leaves.
        if !plan.depart.isEmpty, !plan.back.isEmpty, plan.back < plan.depart, var day = FlightDay.date(plan.back), let start = FlightDay.date(plan.depart) {
            while day < start, let next = Calendar.current.date(byAdding: .month, value: 1, to: day) { day = next }
            plan.back = FlightDay.text(day)
        }
        return plan
    }
}

enum FlightDay {
    private static let form: DateFormatter = {
        let form = DateFormatter()
        form.locale = Locale(identifier: "en_US_POSIX")
        form.dateFormat = "yyyy-MM-dd"
        return form
    }()
    static func date(_ words: String) -> Date? { form.date(from: words) }
    static func text(_ date: Date) -> String { form.string(from: date) }
    static func shown(_ words: String) -> String {
        guard let day = date(words) else { return "" }
        let parts = Calendar.current.dateComponents([.month, .day], from: day)
        return "\(parts.month ?? 0)月\(parts.day ?? 0)日"
    }
}

/// What the rules say about the trip so far: the next question, and the link once everything is chosen.
struct FlightAnswer: Decodable {
    var step = ""
    var say = ""
    var show = ""
    var en = ""
    var url = ""
    var known = true         // false: a city that isn't in the list, searched by its name
    var when = ""            // the month she chose, with the days it searches
    var next: [FlightNext] = []          // hotels, things to do, food: after Google
    var summary = ""         // the whole trip in one line, after Google
    var best = ""            // Google on the best month for this city
}

struct FlightNext: Decodable, Identifiable {
    var key = ""
    var title = ""
    var en = ""
    var url = ""
    var recent = ""
    var seen = false
    var main = false         // the suggested one
    var id: String { key }
}

struct FlightCity: Decodable, Identifiable {
    var name = ""
    var en = ""
    var country = ""
    var codes = ""
    var id: String { name }
}

extension Assistant {
    /// A reply about plane tickets: put it together with what she chose before, and ask the next thing.
    func showFlight(_ new: FlightPlan, more: Bool) {
        let plan = (more ? flightKept ?? FlightPlan() : FlightPlan()).adding(new)
        flight = plan
        flightKept = plan
        sayFlight(plan)
        pose = "GoatTravel"
    }

    private func sayFlight(_ plan: FlightPlan) {
        guard let answer = brain.flight(plan) else { return }
        say = answer.show.simplified
        english = answer.en
        voice = store.mandarin ? answer.show : answer.say
        replied = true
    }

    /// She pressed something on the card: keep it, and ask the next question out loud.
    func changeFlight(_ edit: (inout FlightPlan) -> Void) {
        guard var plan = flight, phase != .thinking else { return }
        plan.searched = false          // a changed trip is asked about again; a place from the map sets it back
        edit(&plan)
        beginTurn()
        speaker.stop()
        flight = plan
        flightKept = plan
        pending = ["kind": "flight", "text": "機票"]          // what she says next is still about this trip
        pendingSince = Date()
        sayFlight(plan)
        speak(voice) { AudioSession.release() }
    }

    func searchFlights() {
        guard let plan = flight ?? flightKept, let answer = brain.flight(plan), let url = URL(string: answer.url) else { return }
        beginTurn()
        speaker.stop()
        store.remember(title: plan.anywhere ? "机票地图" : "机票：" + plan.to.simplified, url: url.absoluteString)
        var after = plan
        after.searched = true
        flight = after
        flightKept = after
        pending = ["kind": "flight", "text": "機票"]
        pendingSince = Date()
        sayFlight(after)          // what she finds on the screen when she comes back
        speak(spoken("好，幫你搵機票。", "好，帮你找机票。")) { Task { await self.openApp(url) } }
    }

    /// No place in mind: the month and the most she would pay, then Google's map.
    func searchIdeas(month: String, price: Int) {
        guard var plan = flight, phase != .thinking else { return }
        plan.month = month
        plan.depart = ""
        plan.back = ""
        plan.price = price
        flight = plan
        flightKept = plan
        searchFlights()
    }

    /// Hotels, things to do or food, from the card after Google.
    func openNext(_ item: FlightNext) {
        guard var plan = flight, phase != .thinking, let url = URL(string: item.url) else { return }
        if !plan.seen.contains(item.key) { plan.seen.append(item.key) }
        beginTurn()
        speaker.stop()
        flight = plan
        flightKept = plan
        sayFlight(plan)          // the bubble moves on to the next one
        store.remember(title: item.recent.simplified, url: item.url)
        speak(spoken("好。", "好。")) { Task { await self.openApp(url) } }
    }

    /// "不知道几月好？": Google on the best time to go. The card waits.
    func searchBestMonth(_ words: String) {
        guard phase != .thinking, let url = URL(string: words) else { return }
        beginTurn()
        speaker.stop()
        pending = ["kind": "flight", "text": "機票"]
        pendingSince = Date()
        speak(spoken("好，上 Google 查下。", "好，上 Google 查一下。")) { Task { await self.openApp(url) } }
    }
}

/// Plane tickets, one question at a time. An answered question folds into one line with 改.
struct FlightPicker: View {
    let plan: FlightPlan
    let english: Bool
    let answer: FlightAnswer
    let find: (String) -> [FlightCity]
    let change: ((inout FlightPlan) -> Void) -> Void
    let typing: () -> Void
    let search: () -> Void
    let ideas: (String, Int) -> Void
    let next: (FlightNext) -> Void
    let bestMonth: (String) -> Void

    @State private var day = Date()
    @State private var exact = false          // 选日子: she wants the calendar
    @State private var other = false          // 其他: she types the city
    @State private var city = ""
    @State private var ideaMonth = ""
    @State private var ideaPrice = 500.0
    @FocusState private var writing: Bool

    private static let shortcuts = [("香港", "Hong Kong"), ("廣州", "Guangzhou"), ("深圳", "Shenzhen")]
    private static let four = Array(repeating: GridItem(.flexible(), spacing: D.Space.gap), count: 4)
    private static let two = Array(repeating: GridItem(.flexible(), spacing: D.Space.gap), count: 2)

    var body: some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            Text(english ? "From New York (JFK · LGA)" : "从纽约出发（JFK · LGA）").sized(D.Text.note, .semibold).foregroundStyle(D.quietInk)
            if answer.step == "after" { after } else if plan.anywhere { lookAround } else { chosen; question }
        }
        .padding(D.Space.inset)
        .frame(maxWidth: .infinity, alignment: .leading)
        .card()
    }

    /// What is already answered.
    @ViewBuilder private var chosen: some View {
        if !plan.to.isEmpty { done("去 " + plan.to.simplified) { $0.to = "" } }
        if !answer.when.isEmpty { done(answer.when) { $0.month = ""; $0.back = ""; $0.oneWay = nil } }
        if !plan.depart.isEmpty { done(FlightDay.shown(plan.depart) + (plan.oneWay == true ? " 单程" : " 出发")) { $0.depart = ""; $0.back = ""; $0.oneWay = nil } }
        if !plan.back.isEmpty, !plan.depart.isEmpty, plan.oneWay != true { done(FlightDay.shown(plan.back) + " 回来") { $0.back = "" } }
        if let people = plan.people { done("\(people) 人") { $0.people = nil } }
        if let price = plan.price, price > 0 { done("每位 $\(price) 以内") { $0.price = nil } }          // only if she said it
        if !plan.sort.isEmpty { done(plan.sort == "cheap" ? "最便宜" : "推荐") { $0.sort = "" } }
    }

    private func done(_ words: String, _ undo: @escaping (inout FlightPlan) -> Void) -> some View {
        HStack(spacing: D.Space.gap) {
            Text("✓ " + words).sized(D.Text.body, .semibold).frame(maxWidth: .infinity, alignment: .leading)
            Button { change(undo) } label: {
                Image(systemName: "pencil").sized(D.Text.body, .semibold).foregroundStyle(Color.jade).accessibilityLabel("改").frame(minWidth: D.Tap.min, minHeight: D.Tap.min).contentShape(Rectangle())
            }
            .buttonStyle(SoftPress())
        }
    }

    @ViewBuilder private var question: some View {
        switch answer.step {
        case "to": cities
        case "depart": departure
        case "back": calendar("回来日期", from: FlightDay.date(plan.depart) ?? Date(), ahead: 7) { plan, day in plan.back = day }
        case "sort": sortChoice
        default: confirm
        }
    }

    /// Back from Google: the trip in one line, then what to look at next. From the map, first which place.
    @ViewBuilder private var after: some View {
        done(answer.summary.simplified) { $0.month = ""; $0.depart = ""; $0.back = "" }
        if plan.anywhere {
            if other {
                typedCity
            } else {
                cityChips
            }
            DouDouButton(look: .main, title: "再看地图", meaning: english ? "See the map again" : nil, minHeight: D.Tap.button, titleSize: 17, action: search)
        } else {
            DouDouButton(look: .main, title: "机票", meaning: english ? "Flights" : nil, minHeight: D.Tap.button, titleSize: 17, action: search)
            ForEach(answer.next.filter { $0.key == "hotel" }) { nextButton($0) }
            HStack(spacing: D.Space.gap) {
                ForEach(answer.next.filter { $0.key != "hotel" }) { nextButton($0) }
            }
        }
    }

    private func nextButton(_ item: FlightNext) -> some View {
        DouDouButton(look: .main, title: (item.seen ? "✓ " : "") + item.title, meaning: english ? item.en : nil, minHeight: D.Tap.button, titleSize: 17) { next(item) }
    }

    /// Recommended is the suggested answer (main button), cheapest the other (STYLE.md: answers, two side by side).
    private var sortChoice: some View {
        HStack(spacing: D.Space.gap) {
            DouDouButton(look: .main, title: "推荐", meaning: english ? "Recommended" : nil, minHeight: D.Tap.button) { change { $0.sort = "best" } }
            DouDouButton(look: .other, title: "最便宜", meaning: english ? "Cheapest" : nil, minHeight: D.Tap.button) { change { $0.sort = "cheap" } }
        }
    }

    private func pick(_ name: String) {
        city = ""
        other = false
        change {
            if $0.anywhere {          // a place from the map: straight to what to look at there
                $0.anywhere = false
                $0.price = nil
                $0.searched = true
                $0.seen = []
            }
            $0.to = name
        }
    }

    /// What she typed: the list's own name when it is clearly that city, else her words.
    private func typed() {
        let words = city.trimmingCharacters(in: .whitespaces)
        guard !words.isEmpty else { return }
        let matches = find(words)
        let same = matches.first { $0.name == words.traditional || $0.en.lowercased() == words.lowercased() }
        pick(same?.name ?? (matches.count == 1 ? matches[0].name : words.traditional))
    }

    @ViewBuilder private var cities: some View {
        Text(english ? "Where to?" : "去哪里？").sized(D.Text.body, .semibold)
        if other {
            typedCity
        } else {
            cityChips
            DouDouButton(look: .other, title: "还没想好？看价钱找地方", meaning: english ? "Not sure? Look by price" : nil, minHeight: D.Tap.button, titleSize: 17) {
                change { $0.anywhere = true; $0.price = nil }
            }
        }
    }

    private var typedCity: some View {
        HStack(spacing: D.Space.gap) {
            TextField("城市名", text: $city)
                .sized(D.Text.body, .semibold)
                .focused($writing)
                .submitLabel(.done)
                .onSubmit(typed)
                .padding(.horizontal, D.Space.edge)
                .frame(minHeight: D.Tap.button)
                .background(.chip, in: RoundedRectangle(cornerRadius: D.Radius.box))
                .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.jade, lineWidth: 1))
                .onAppear { writing = true }
            DouDouButton(look: .main, title: "好", meaning: english ? "OK" : nil, fillsWidth: false, action: typed)
        }
    }

    private var cityChips: some View {
        LazyVGrid(columns: Self.two, spacing: D.Space.gap) {
            ForEach(Self.shortcuts, id: \.0) { item in
                DouDouChip(title: item.0.simplified, meaning: english ? item.1 : nil, isChosen: false) { pick(item.0) }
            }
            DouDouChip(title: "其他", meaning: english ? "Other" : nil, isChosen: false) { other = true; typing() }
        }
    }

    /// Twelve months; each is the next one to come.
    private static func ym(_ month: Int) -> String {
        let now = Calendar.current.dateComponents([.year, .month], from: Date())
        let year = (now.year ?? 0) + (month < (now.month ?? 1) ? 1 : 0)
        return String(format: "%04d-%02d", year, month)
    }

    private func months(chosen: String, _ press: @escaping (String) -> Void) -> some View {
        LazyVGrid(columns: Self.four, spacing: D.Space.gap) {
            ForEach(1...12, id: \.self) { month in
                DouDouChip(title: "\(month)月", isChosen: chosen == Self.ym(month)) { press(Self.ym(month)) }
            }
        }
    }

    @ViewBuilder private var departure: some View {
        HStack(spacing: D.Space.gap) {
            DouDouChip(title: "来回", meaning: english ? "Return" : nil, isChosen: plan.oneWay != true) { change { $0.oneWay = false } }
            DouDouChip(title: "单程", meaning: english ? "One way" : nil, isChosen: plan.oneWay == true) { change { $0.oneWay = true } }
        }
        if exact {
            calendar("出发日期", from: Date(), ahead: 0) { plan, day in plan.depart = day; plan.month = "" }
        } else {
            Text(english ? "Which month?" : "几月去？").sized(D.Text.body, .semibold)
            months(chosen: plan.month) { month in change { $0.month = month; $0.back = "" } }
            DouDouButton(look: .other, title: "选日子", meaning: english ? "Pick exact days" : nil, minHeight: D.Tap.button, titleSize: 17) { exact = true }
            DouDouButton(look: .other, title: "不知道几月好？", meaning: english ? "Not sure which month?" : nil, minHeight: D.Tap.button, titleSize: 17) { bestMonth(answer.best) }
        }
    }

    /// No place in mind.
    private var lookAround: some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            Text(english ? "Which month?" : "几月去？").sized(D.Text.body, .semibold)
            months(chosen: ideaMonth) { ideaMonth = $0 }
            Text(english ? "About how much for the ticket?" : "机票大概几多钱？").sized(D.Text.body, .semibold)
            Text(english ? "Round trip, each, under $\(Int(ideaPrice))" : "来回每人 $\(Int(ideaPrice)) 以内").sized(D.Text.talk, .semibold).frame(maxWidth: .infinity)
            Slider(value: $ideaPrice, in: 200...2000, step: 50) { Text("价钱") } minimumValueLabel: {
                Text("$200").sized(D.Text.small)
            } maximumValueLabel: {
                Text("$2,000").sized(D.Text.small)
            }
            .tint(Color.jade)
            DouDouButton(look: .main, title: "看看可以去哪里", meaning: english ? "Show me places" : nil, minHeight: D.Tap.button, titleSize: 17) {
                ideas(ideaMonth, Int(ideaPrice))
            }
            Button { change { $0.anywhere = false; $0.price = nil; $0.month = ""; $0.region = "" } } label: {
                Text(english ? "I have a city" : "我想好地方了").sized(D.Text.body, .semibold).foregroundStyle(Color.jade)
                    .frame(maxWidth: .infinity, minHeight: D.Tap.min).contentShape(Rectangle())
            }
            .buttonStyle(SoftPress())
        }
        .onAppear(perform: fill)
        .onChange(of: plan) { fill() }
    }

    /// What she already said, else next month and $500.
    private func fill() {
        let next = Calendar.current.component(.month, from: Date()) % 12 + 1
        ideaMonth = plan.month.isEmpty ? Self.ym(next) : plan.month
        let start = ["", "mexico", "caribbean", "canada"].contains(plan.region) ? 500 : 1500          // far away costs more
        ideaPrice = Double(min(max(plan.price ?? start, 200), 2000))
    }

    private func calendar(_ title: String, from first: Date, ahead: Int, _ keep: @escaping (inout FlightPlan, String) -> Void) -> some View {
        let start = Calendar.current.startOfDay(for: first)
        return VStack(spacing: D.Space.gap) {
            Text(title).sized(D.Text.body, .semibold).frame(maxWidth: .infinity, alignment: .leading)
            DatePicker(title, selection: $day, in: start..., displayedComponents: .date)
                .datePickerStyle(.graphical)
                .labelsHidden()
                .tint(Color.jade)
                .environment(\.locale, Locale(identifier: "zh-Hans"))
            DouDouButton(look: .main, title: FlightDay.shown(FlightDay.text(max(day, start))) + "，下一步", meaning: english ? "Next" : nil,
                         minHeight: D.Tap.button, titleSize: 17) {
                let chosen = FlightDay.text(max(day, start))
                change { keep(&$0, chosen) }
            }
        }
        .id(title)
        .onAppear {
            var opens = Calendar.current.date(byAdding: .day, value: ahead, to: start) ?? start
            if ahead == 0, !plan.month.isEmpty, let month = FlightDay.date(plan.month + "-01") { opens = max(month, start) }
            day = opens
        }
    }

    private var confirm: some View {
        VStack(spacing: D.Space.gap) {
            Text(answer.known ? "只找直飞或转一次机。" : "这个城市只能照名字找，不能限转机次数。")
                .sized(D.Text.note, .semibold)
                .frame(maxWidth: .infinity, alignment: .leading)
            DouDouButton(look: .main, title: "啱，帮我找机票", meaning: english ? "Yes, find flights" : nil, minHeight: D.Tap.button, titleSize: 17, action: search)
        }
    }
}
