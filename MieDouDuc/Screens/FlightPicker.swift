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

    var facts: [String: Any] {
        var facts: [String: Any] = ["to": to, "depart": depart, "back": back, "sort": sort, "oneWay": oneWay ?? false]
        if let people { facts["people"] = people }
        if let price { facts["price"] = price }
        return facts
    }

    /// What she just said, over what was already chosen.
    func adding(_ new: FlightPlan) -> FlightPlan {
        var plan = self
        if !new.to.isEmpty { plan.to = new.to }
        if !new.depart.isEmpty { plan.depart = new.depart }
        if !new.back.isEmpty { plan.back = new.back; plan.oneWay = false }
        if !new.month.isEmpty { plan.month = new.month }
        if let oneWay = new.oneWay { plan.oneWay = oneWay }
        if let people = new.people { plan.people = people }
        if let price = new.price { plan.price = price }
        if !new.sort.isEmpty { plan.sort = new.sort }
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
        store.remember(title: "机票：" + plan.to.simplified, url: url.absoluteString)
        speak(spoken("好，幫你搵機票。", "好，帮你找机票。")) { Task { await self.openApp(url) } }
    }

    /// The link, in a text to her daughter; she presses Send herself.
    func sendFlights() {
        guard let plan = flight, let answer = brain.flight(plan), !answer.url.isEmpty else { return }
        let daughter = store.places.first { $0.name.range(of: "女儿|女兒|囡|daughter", options: [.regularExpression, .caseInsensitive]) != nil && !($0.phone ?? "").isEmpty }
        messageDraft = MessageDraft(phone: daughter?.phone ?? "", name: daughter?.name ?? "", body: "帮我看看这个机票：\n" + answer.url)
    }
}

/// Plane tickets, one question at a time. An answered question folds into one line with 改.
struct FlightPicker: View {
    let plan: FlightPlan
    let english: Bool
    let answer: FlightAnswer
    let find: (String) -> [FlightCity]
    let change: ((inout FlightPlan) -> Void) -> Void
    let listen: () -> Void
    let search: () -> Void
    let send: () -> Void

    @State private var day = Date()
    @State private var city = ""

    private static let shortcuts = [("廣州", "Guangzhou"), ("香港", "Hong Kong"), ("深圳", "Shenzhen"), ("上海", "Shanghai")]
    private static let recentKey = "flightCities"
    private var recent: [String] {
        (UserDefaults.standard.stringArray(forKey: Self.recentKey) ?? []).filter { name in !Self.shortcuts.contains { $0.0 == name } }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            Text(english ? "From New York (JFK · LGA)" : "从纽约出发（JFK · LGA）").sized(17, .semibold).foregroundStyle(D.quietInk)
            if !plan.to.isEmpty { done("去 " + plan.to.simplified) { $0.to = "" } }
            if !plan.depart.isEmpty { done(FlightDay.shown(plan.depart) + (plan.oneWay == true ? " 单程" : " 出发")) { $0.depart = ""; $0.back = ""; $0.oneWay = nil } }
            if !plan.back.isEmpty, plan.oneWay != true { done(FlightDay.shown(plan.back) + " 回来") { $0.back = "" } }
            if let people = plan.people { done("\(people) 人") { $0.people = nil } }
            if let price = plan.price { done(price == 0 ? "价钱不限" : "每位 $\(price) 以内") { $0.price = nil } }
            if !plan.sort.isEmpty { done(plan.sort == "cheap" ? "最便宜" : "最好") { $0.sort = "" } }
            question
        }
        .padding(D.Space.inset)
        .frame(maxWidth: .infinity, alignment: .leading)
        .card()
    }

    private func done(_ words: String, _ undo: @escaping (inout FlightPlan) -> Void) -> some View {
        HStack(spacing: D.Space.gap) {
            Text("✓ " + words).sized(20, .bold).frame(maxWidth: .infinity, alignment: .leading)
            Button { change(undo) } label: {
                Text("改").sized(20, .bold).foregroundStyle(Color.jade).frame(minWidth: D.Tap.min, minHeight: D.Tap.min).contentShape(Rectangle())
            }
            .buttonStyle(SoftPress())
        }
    }

    @ViewBuilder private var question: some View {
        switch answer.step {
        case "to": cities
        case "depart": departure
        case "back": calendar("回来日期", from: FlightDay.date(plan.depart) ?? Date(), ahead: 7) { plan, day in plan.back = day }
        case "people": row((1...4).map { number($0) })
        case "price": prices
        case "sort": row([("最便宜", "Cheapest", { $0.sort = "cheap" }), ("最好", "Best", { $0.sort = "best" })])
        default: confirm
        }
    }

    private func row(_ choices: [(String, String, (inout FlightPlan) -> Void)]) -> some View {
        HStack(spacing: D.Space.gap) {
            ForEach(choices, id: \.0) { choice in
                DouDouChip(title: choice.0, meaning: english ? choice.1 : nil, isChosen: false) { change(choice.2) }
            }
        }
    }

    private func number(_ people: Int) -> (String, String, (inout FlightPlan) -> Void) {
        ("\(people) 人", "\(people)", { $0.people = people })
    }

    private func pick(_ name: String) {
        var names = UserDefaults.standard.stringArray(forKey: Self.recentKey) ?? []
        names.removeAll { $0 == name }
        UserDefaults.standard.set(Array(([name] + names).prefix(2)), forKey: Self.recentKey)
        city = ""
        change { $0.to = name }
    }

    private var cities: some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            HStack(spacing: D.Space.gap) {
                ForEach(Self.shortcuts, id: \.0) { item in
                    DouDouChip(title: item.0.simplified, meaning: english ? item.1 : nil, isChosen: false) { pick(item.0) }
                }
            }
            if !recent.isEmpty {
                Text(english ? "Searched before" : "最近找过").sized(17, .semibold).foregroundStyle(D.quietInk)
                HStack(spacing: D.Space.gap) {
                    ForEach(recent, id: \.self) { name in DouDouChip(title: name.simplified, isChosen: false) { pick(name) } }
                }
            }
            DouDouButton(variant: .soft, title: "🎤 别的地方，说给我听", meaning: english ? "Another city: say it" : nil, minHeight: D.Tap.button, titleSize: 20, action: listen)
            TextField("或者打城市名", text: $city)
                .sized(20, .semibold)
                .submitLabel(.done)
                .onSubmit { if !city.isEmpty { pick(find(city).first?.name ?? city) } }
                .padding(.horizontal, D.Space.edge)
                .frame(minHeight: D.Tap.min)
                .background(.chip, in: RoundedRectangle(cornerRadius: D.Radius.box))
                .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.jadeEdge, lineWidth: 1))
            ForEach(find(city)) { match in
                Button { pick(match.name) } label: {
                    VStack(alignment: .leading, spacing: D.Space.line) {
                        Text(match.name.simplified).sized(20, .bold)
                        Text(match.country.simplified + " · " + match.codes).sized(15).foregroundStyle(D.quietInk)
                    }
                    .frame(maxWidth: .infinity, minHeight: D.Tap.button, alignment: .leading)
                    .contentShape(Rectangle())
                }
                .buttonStyle(SoftPress())
            }
        }
    }

    private var departure: some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            HStack(spacing: D.Space.gap) {
                DouDouChip(title: "来回", meaning: english ? "Return" : nil, isChosen: plan.oneWay != true) { change { $0.oneWay = false } }
                DouDouChip(title: "单程", meaning: english ? "One way" : nil, isChosen: plan.oneWay == true) { change { $0.oneWay = true } }
            }
            calendar("出发日期", from: Date(), ahead: 0) { plan, day in plan.depart = day }
        }
    }

    private func calendar(_ title: String, from first: Date, ahead: Int, _ keep: @escaping (inout FlightPlan, String) -> Void) -> some View {
        let start = Calendar.current.startOfDay(for: first)
        return VStack(spacing: D.Space.gap) {
            Text(title).sized(20, .bold).frame(maxWidth: .infinity, alignment: .leading)
            DatePicker(title, selection: $day, in: start..., displayedComponents: .date)
                .datePickerStyle(.graphical)
                .labelsHidden()
                .tint(Color.jade)
                .environment(\.locale, Locale(identifier: "zh-Hans"))
            DouDouButton(variant: .solid, title: FlightDay.shown(FlightDay.text(max(day, start))) + "，下一步", meaning: english ? "Next" : nil,
                         minHeight: D.Tap.button, titleSize: 20) {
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

    private var prices: some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            row([("$500", "$500", { $0.price = 500 }), ("$1,000", "$1,000", { $0.price = 1000 }), ("$1,500", "$1,500", { $0.price = 1500 })])
            row([("$2,000", "$2,000", { $0.price = 2000 }), ("不限", "Any price", { $0.price = 0 })])
            Text("一个人的票价，含税。行李可能另外收费。").sized(15).foregroundStyle(D.quietInk)
        }
    }

    private var confirm: some View {
        VStack(spacing: D.Space.gap) {
            Text(answer.known ? "只找直飞或转一次机。买票前可以发给女儿看。" : "这个城市只能照名字找，不能限转机次数。买票前发给女儿看看。")
                .sized(17, .semibold)
                .frame(maxWidth: .infinity, alignment: .leading)
            DouDouButton(variant: .solid, title: "啱，帮我找机票", meaning: english ? "Yes, find flights" : nil, minHeight: D.Tap.button, titleSize: 20, action: search)
            DouDouButton(variant: .soft, title: "📤 发给女儿帮我看", meaning: english ? "Send to my daughter" : nil, minHeight: D.Tap.button, titleSize: 20, action: send)
        }
    }
}
