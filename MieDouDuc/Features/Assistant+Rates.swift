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

    /// Asks the Worker's /rate for today's rates from 1 US dollar, then shows the four-row table.
    func tellRates(visit thisVisit: Int) async {
        let codes = Assistant.rateCodes.map(\.code).joined(separator: ",")
        guard let url = WorkerConfig.serverURL("/rate", query: [URLQueryItem(name: "quotes", value: codes)]) else {
            return couldNot("我而家攞唔到匯率嘅資料。", "我现在查不到汇率的资料。", en: "Couldn't reach the exchange rate service.", settings: false)
        }
        var found: [String: Double]?
        do {
            let (data, _) = try await URLSession.shared.data(for: WorkerConfig.request(url, timeout: 9))
            if let json = try JSONSerialization.jsonObject(with: data) as? [String: Any] {
                found = (json["rates"] as? [String: NSNumber])?.mapValues { $0.doubleValue }
            }
        } catch {
            found = nil
        }
        guard visit == thisVisit else { return }
        guard let found else {
            return couldNot("我而家攞唔到匯率嘅資料。", "我现在查不到汇率的资料。", en: "Couldn't reach the exchange rate service.", settings: false)
        }
        let mandarin = store.mandarin
        let rows: [RateRow] = Assistant.rateCodes.compactMap { item in
            guard let rate = found[item.code], rate > 0 else { return nil }
            return RateRow(code: item.code, name: mandarin ? item.zh : item.yue, rate: rate)
        }
        guard !rows.isEmpty else {
            return couldNot("我而家攞唔到匯率嘅資料。", "我现在查不到汇率的资料。", en: "Couldn't reach the exchange rate service.", settings: false)
        }
        let spoken = rows.map { $0.name + " " + $0.shown }.joined(separator: ",")
        let yue = "1 美金 = " + spoken + "。銀行同找換店會少少唔同。"
        let zh = "1 美元 = " + spoken + "。银行和换钱店会有一点不同。"
        show(mandarin ? zh : yue, en: "1 USD = " + rows.map { $0.code + " " + $0.shown }.joined(separator: ", ") + ". Banks charge a little more.")
        rateRows = rows
        pose = "GoatNotes"
        voice = mandarin ? zh : yue
    }
}
