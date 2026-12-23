import Foundation

/// One row of the rate table: the currency's name and code, and what 1 US dollar buys.
struct RateRow: Identifiable {
    let code: String      // CNY, HKD, SGD, JPY: shown small, in English
    let name: String      // 人民幣 (or 人民币 in Mandarin)
    let rate: Double      // units of this currency for 1 US dollar
    var id: String { code }
    var shown: String { rate >= 100 ? String(format: "%.1f", rate) : String(format: "%.2f", rate) }
}

extension Assistant {
    /// The four currencies she sees by default, in order: Cantonese name, Mandarin name.
    static let rateCodes: [(code: String, yue: String, zh: String)] = [
        ("CNY", "人民幣", "人民币"), ("HKD", "港幣", "港币"), ("SGD", "新加坡幣", "新加坡币"), ("JPY", "日圓", "日元")
    ]

    /// Shows the four-row table: today's rates, or with no internet the last ones saved, with their date.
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
            return RateRow(code: item.code, name: mandarin ? item.zh : item.yue, rate: rate)
        }
        guard !rows.isEmpty else {
            return couldNot("我而家攞唔到匯率嘅資料。", "我现在查不到汇率的资料。", en: "Couldn't reach the exchange rate service.", settings: false)
        }
        let spoken = rows.map { $0.name + " " + $0.shown }.joined(separator: ",")
        // A saved rate from another day says so.
        let old = Calendar.current.isDateInToday(table.day) ? nil : Calendar.current.dateComponents([.month, .day], from: table.day)
        let yueDay = old.map { "呢個係 \($0.month ?? 0)月\($0.day ?? 0)號嘅匯率。" } ?? ""
        let zhDay = old.map { "这是 \($0.month ?? 0)月\($0.day ?? 0)号的汇率。" } ?? ""
        let enDay = old.map { " Saved rate from \($0.month ?? 0)/\($0.day ?? 0)." } ?? ""
        let yue = "1 美金 = " + spoken + "。" + yueDay + "銀行同找換店會少少唔同。"
        let zh = "1 美元 = " + spoken + "。" + zhDay + "银行和换钱店会有一点不同。"
        show(mandarin ? zh : yue, en: "1 USD = " + rows.map { $0.code + " " + $0.shown }.joined(separator: ", ") + "." + enDay + " Banks charge a little more.")
        rateRows = rows
        pose = "GoatNotes"
        voice = mandarin ? zh : yue
    }
}
