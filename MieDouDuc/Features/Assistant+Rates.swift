import Foundation

/// One row of the rate table: the currency's name and code, and what 1 US dollar buys.
struct RateRow: Identifiable {
    let code: String      // CNY, HKD, EUR...: shown small, in English
    let name: String      // 人民幣 (or 人民币 in Mandarin)
    let rate: Double      // units of this currency for 1 US dollar
    let updated: Date     // when the phone last fetched it
    var id: String { code }

    private static let signs = ["CNY": "¥", "HKD": "HK$", "SGD": "S$", "JPY": "¥", "EUR": "€", "GBP": "£", "TWD": "NT$", "CAD": "C$", "AUD": "A$"]

    /// What that many US dollars buys, with the money sign: ¥6.71, ¥8,085.
    func shown(for dollars: Double) -> String {
        let value = dollars * rate
        let places = value >= 1000 ? 0 : 2
        return (Self.signs[code] ?? "") + value.formatted(.number.precision(.fractionLength(places)).locale(Locale(identifier: "en_US")))
    }
}

extension Assistant {
    /// Every currency a row can show: Cantonese name, Mandarin name.
    static let rateNames: [String: (yue: String, zh: String)] = [
        "CNY": ("人民幣", "人民币"), "HKD": ("港幣", "港币"), "SGD": ("新加坡幣", "新加坡币"), "JPY": ("日圓", "日元"),
        "EUR": ("歐元", "欧元"), "GBP": ("英鎊", "英镑"), "TWD": ("台幣", "台币"), "CAD": ("加幣", "加币"), "AUD": ("澳幣", "澳币")
    ]
    /// The four she sees by default, in order.
    static let rateCodes = ["CNY", "HKD", "SGD", "JPY"]

    func rateRow(_ code: String, rates: [String: Double], updated: Date) -> RateRow? {
        guard let rate = rates[code], rate > 0, let name = Assistant.rateNames[code] else { return nil }
        return RateRow(code: code, name: store.mandarin ? name.zh : name.yue, rate: rate, updated: updated)
    }

    /// Shows the four-row table: today's rates, or with no internet the last ones saved. Nothing is read aloud:
    /// the table says it all, and says when it was fetched.
    func tellRates(visit thisVisit: Int) async {
        let table = await actions.usdRates()
        guard visit == thisVisit else { return }
        guard let table else {
            return couldNot("我而家攞唔到匯率嘅資料。", "我现在查不到汇率的资料。", en: "Couldn't reach the exchange rate service.", settings: false)
        }
        let rows = Assistant.rateCodes.compactMap { rateRow($0, rates: table.rates, updated: table.day) }
        guard !rows.isEmpty else {
            return couldNot("我而家攞唔到匯率嘅資料。", "我现在查不到汇率的资料。", en: "Couldn't reach the exchange rate service.", settings: false)
        }
        show("请看下面。\n想看别的货币，可以问「欧元汇率」。", en: "See below. For another currency, ask for the euro rate.")
        rateAmount = 1
        rateRows = rows
        pose = "GoatNotes"
        voice = ""          // shown, not spoken
    }

    /// One currency she named, from US dollars: its row alone, and he says that one conversion.
    func tellOneRate(_ amount: Double, to: String, visit thisVisit: Int) async {
        let table = await actions.usdRates()
        guard visit == thisVisit else { return }
        var facts: [String: Any] = ["amount": amount, "from": "USD", "to": to, "mandarin": store.mandarin, "brief": true]
        if let table, !Calendar.current.isDateInToday(table.day) {          // a saved rate: he says which day's
            facts["month"] = Calendar.current.component(.month, from: table.day)
            facts["day"] = Calendar.current.component(.day, from: table.day)
        }
        guard let table, let row = rateRow(to, rates: table.rates, updated: table.day) else {
            return couldNot("我而家攞唔到匯率嘅資料。", "我现在查不到汇率的资料。", en: "Couldn't reach the exchange rate service.", settings: false)
        }
        facts["rate"] = row.rate
        guard let words = brain.money(facts) else {
            return couldNot("我而家攞唔到匯率嘅資料。", "我现在查不到汇率的资料。", en: "Couldn't reach the exchange rate service.", settings: false)
        }
        show(words.show, en: words.en)
        rateAmount = amount
        rateRows = [row]
        pose = "GoatNotes"
        voice = words.say
    }
}
