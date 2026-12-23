import Foundation

/// One row of the rate table: the currency's name and code, and what 1 US dollar buys.
struct RateRow: Identifiable {
    let code: String      // CNY, HKD, SGD, JPY: shown small, in English
    let name: String      // 人民幣 (or 人民币 in Mandarin)
    let rate: Double      // units of this currency for 1 US dollar
    let updated: Date     // when the phone last fetched it
    var id: String { code }
    var shown: String { rate >= 100 ? String(format: "%.1f", rate) : String(format: "%.2f", rate) }
}

extension Assistant {
    /// The four currencies she sees by default, in order: Cantonese name, Mandarin name.
    static let rateCodes: [(code: String, yue: String, zh: String)] = [
        ("CNY", "人民幣", "人民币"), ("HKD", "港幣", "港币"), ("SGD", "新加坡幣", "新加坡币"), ("JPY", "日圓", "日元")
    ]

    /// Shows the four-row table: today's rates, or with no internet the last ones saved. Nothing is read aloud:
    /// the table says it all, and says when it was fetched.
    func tellRates(visit thisVisit: Int) async {
        let table = await actions.usdRates()
        guard visit == thisVisit else { return }
        guard let table else {
            return couldNot("我而家攞唔到匯率嘅資料。", "我现在查不到汇率的资料。", en: "Couldn't reach the exchange rate service.", settings: false)
        }
        let found = table.rates
        let mandarin = store.mandarin
        let rows: [RateRow] = Assistant.rateCodes.compactMap { item in
            guard let rate = found[item.code], rate > 0 else { return nil }
            return RateRow(code: item.code, name: mandarin ? item.zh : item.yue, rate: rate, updated: table.day)
        }
        guard !rows.isEmpty else {
            return couldNot("我而家攞唔到匯率嘅資料。", "我现在查不到汇率的资料。", en: "Couldn't reach the exchange rate service.", settings: false)
        }
        show("请看下面。\n想看别的货币，可以问「欧元汇率」。", en: "See below. For another currency, ask for the euro rate.")
        rateRows = rows
        pose = "GoatNotes"
        voice = ""          // shown, not spoken
    }
}
