import SwiftUI
import Translation
import UIKit
import UserNotifications
import WebKit

extension Assistant {
    func tellBus(_ line: String, near: Bool, after: Bool = false, other: Bool = false, visit thisVisit: Int) async {
        if near || !store.busReady { return await tellNearby(line, after: after, other: other, visit: thisVisit) }
        let found = try? await actions.buses()
        guard visit == thisVisit else { return }
        // Not a bus of her own stop: look around her instead.
        if let found, !line.isEmpty, !found.contains(where: { sameLine($0.line, line) }) { return await tellNearby(line, visit: thisVisit) }
        let facts: [String: Any] = [
            "line": line, "mandarin": store.mandarin, "after": after,
            "buses": (found ?? []).map { ["line": $0.line, "to": $0.to, "min": $0.minutes] as [String: Any] }
        ]
        guard let found, let words = brain.bus(facts) else {
            couldNot("我而家攞唔到 bus 嘅資料。", "我現在查不到 bus 的資料。", en: "No bus times. Check the internet, the server address and the stop code in Family settings.", settings: false)
            return
        }
        show(words.show, en: words.en, buttons: words.buttons)
        let mine = found.filter { line.isEmpty || sameLine($0.line, line) }
        buses = Array(mine.dropFirst(after ? 1 : 0).prefix(4))
        if let first = mine.first { lastBus = (line: first.line.uppercased().replacingOccurrences(of: "-SBS", with: ""), near: false, at: Date()) }
        pose = "GoatTravel"
        voice = words.say
    }

    func tellNearby(_ line: String, after: Bool = false, other: Bool = false, visit thisVisit: Int) async {
        var stops: [BusStop] = []
        do {
            guard let found = try await actions.nearbyStops(line: line) else {
                guard visit == thisVisit else { return }
                couldNot("我唔知你而家喺邊。", "我不知道你現在在哪裡。", en: "No location. Turn it on in Settings > Apps > 咩都得 > Location.")
                buttons = [ReplyButton(label: "🗺️ 打开地图", text: "開地圖搵巴士站", english: "Open the map")]
                pose = "GoatSorry"
                return
            }
            // "Another stop" leaves out her own.
            let mine = store.busStop.trimmingCharacters(in: .whitespaces)
            stops = other ? found.filter { $0.id != mine } : found
            if after { stops = laterBuses(stops, line) }
        } catch {
            guard visit == thisVisit else { return }
            var reason = "Check the internet and the server address in Family settings."
            if case ActionProblem.server(let words) = error { reason = words }
            couldNot("我而家攞唔到附近 bus 嘅資料。", "我現在查不到附近 bus 的資料。", en: "No nearby buses. " + reason, settings: false)
            buttons = [ReplyButton(label: "🗺️ 打开地图", text: "開地圖搵巴士站", english: "Open the map")]
            pose = "GoatSorry"
            return
        }
        guard visit == thisVisit else { return }
        let facts: [String: Any] = [
            "line": line, "mandarin": store.mandarin,
            "stops": stops.map { stop in
                ["stop": stop.id, "buses": stop.buses.map { ["line": $0.line, "to": $0.to, "min": $0.minutes] as [String: Any] }] as [String: Any]
            }
        ]
        guard let words = brain.nearBuses(facts) else { return }
        show(words.show, en: words.en, buttons: words.buttons)
        nearStops = stops.filter { !$0.buses.isEmpty }
        let soonest = stops.flatMap { $0.buses }.min { $0.minutes < $1.minutes }
        let shownLine: String = line.isEmpty ? (soonest?.line.uppercased() ?? "") : line
        lastBus = (line: shownLine, near: true, at: Date())
        pose = "GoatTravel"
        voice = words.say
    }

    /// The same stops without the first bus of each line.
    func laterBuses(_ stops: [BusStop], _ line: String) -> [BusStop] {
        stops.map { stop in
            var seen: Set<String> = [], later: [BusTime] = []
            for bus in stop.buses {
                if seen.contains(bus.line + bus.to) { later.append(bus) } else { seen.insert(bus.line + bus.to) }
            }
            return BusStop(id: stop.id, name: stop.name, meters: stop.meters, buses: later)
        }
    }

    func tellSubway(_ lines: [String], when: String = "", visit thisVisit: Int) async {
        let feed = try? await actions.subwayAlerts()
        guard visit == thisVisit else { return }
        guard let feed, let found = brain.subway(feed, lines: lines, when: when) else {
            couldNot("我而家攞唔到地鐵嘅資料。", "我現在查不到地鐵的資料。", en: "Couldn't reach the MTA's subway alerts.", settings: false)
            return
        }
        let alerts = await inChinese(found.alerts)
        guard visit == thisVisit else { return }
        show(found.words.show, en: found.words.en)
        subway = alerts
        pose = "GoatTravel"
        voice = found.words.say
    }

    /// The MTA's details in Chinese. Without the languages on the iPhone, the English stays.
    func inChinese(_ alerts: [SubwayAlert]) async -> [SubwayAlert] {
        guard !alerts.isEmpty, let chinese = await translator.translate(alerts.map { $0.english }, toEnglish: false, patience: 6, mayDownload: false) else { return alerts }
        var all = alerts
        for index in all.indices where chinese.indices.contains(index) { all[index].chinese = chinese[index] }
        return all
    }

    /// The star on a stop: from now on the Bus button shows this one.
    func keepStop(_ stop: BusStop) {
        store.busStop = stop.id
        refreshHome()
        UIImpactFeedbackGenerator(style: .medium).impactOccurred()
    }
}
