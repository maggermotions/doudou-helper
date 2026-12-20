import SwiftUI
import UIKit

/// "坐地铁去唐人街": he says the way himself, one step at a time. When that can't be done, the map opens as before.
extension Assistant {
    /// A bus or subway trip he can plan himself. Not if she named a map, or while the server has no key.
    func plansTrip(_ url: URL) -> Bool {
        guard store.sayTrips, url.fragment == nil, url.host == "www.google.com", url.path.hasPrefix("/maps/dir") else { return false }
        if Assistant.part("travelmode", of: url) == "walking" { return true }      // Apple Maps gives the turns: no server needed
        return store.busServerReady && Date() > tripsRest && Assistant.part("travelmode", of: url) == "transit"
    }

    private static func part(_ name: String, of url: URL) -> String? {
        URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == name }?.value
    }

    /// False: he couldn't, so the map should open.
    func tellWay(_ url: URL, title: String, visit thisVisit: Int) async -> Bool {
        guard let wanted = Assistant.part("destination", of: url), let goal = await actions.spot(wanted) else { return visit != thisVisit }
        let from = Assistant.part("origin", of: url)
        let start = from == nil ? await actions.here() : await actions.spot(from ?? "")
        guard let start, visit == thisVisit else { return visit != thisVisit }
        if Assistant.part("travelmode", of: url) == "walking" {
            guard let walk = await actions.walk(from: start, to: goal), visit == thisVisit else { return visit != thisVisit }
            tripFacts = ["walk": walk.turns, "min": walk.minutes, "title": title.traditional, "mandarin": store.mandarin]
            guard showTrip(0, to: goal.name, url: url) else { return false }
            store.remember(title: title, url: url.absoluteString)
            return true
        }
        do {
            let ways = try await actions.ways(from: start, to: goal)
            guard visit == thisVisit else { return true }
            let rail = heard.range(of: "地鐵|地铁|火車|火车|subway|train|號線|号线|號車|号车", options: [.regularExpression, .caseInsensitive]) != nil
            tripFacts = ["ways": ways, "title": title.traditional, "rail": rail, "mandarin": store.mandarin]
            guard showTrip(0, to: goal.name, url: url) else { return false }
            store.remember(title: title, url: url.absoluteString)
            return true
        } catch {
            // No key yet, or used up: go straight to the map for a while instead of making her wait each time.
            if case ActionProblem.server(let reason) = error {
                tripsRest = Date().addingTimeInterval(reason.contains("used up") ? 21600 : reason.contains("key") || reason == ActionProblem.outdatedServer ? 3600 : 0)
            }
            return visit != thisVisit
        }
    }

    /// The easiest way is number 0, the next best is 1.
    private func showTrip(_ choice: Int, to place: String, url: URL) -> Bool {
        var facts = tripFacts
        facts["choice"] = choice
        guard let found = brain.trip(facts) else { return false }
        show(found.words.show, en: found.words.en, buttons: found.words.buttons)
        trip = Trip(to: place, url: url, steps: found.steps)
        tripChoice = choice
        tripStep = 0
        pending = ["kind": "steps", "id": "trip", "i": 0]
        pendingSince = Date()
        replied = true
        pose = "GoatTravel"
        voice = found.words.say
        return true
    }

    func anotherWay() {
        guard let now = trip else { return }
        beginTurn()
        speaker.stop()
        if showTrip(tripChoice + 1, to: now.to, url: now.url) { speak(voice) { AudioSession.release() } }
    }

    /// She pressed one of the steps in the list.
    func goToStep(_ step: TripStep) {
        guard trip != nil else { return }
        pending = ["kind": "steps", "id": "trip", "i": step.id]
        run("再講", shown: "第\(step.id + 1)步")
    }

    /// While walking: the streets to the station. Otherwise the whole trip. Her steps are still here when she comes back.
    func openTripMap() {
        guard let trip else { return }
        beginTurn()
        speaker.stop()
        var url = trip.url
        if let step = trip.steps.first(where: { $0.id == tripStep }), let lat = step.lat, let lon = step.lon,
           let walk = URL(string: String(format: "https://www.google.com/maps/dir/?api=1&destination=%.6f,%.6f&travelmode=walking", lat, lon)) { url = walk }
        speak(wayBack(from: url)?.said ?? spoken("好，開地圖。", "好，打開地圖。")) { Task { await self.openApp(url) } }
    }
}
