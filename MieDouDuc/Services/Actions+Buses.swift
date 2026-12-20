import AVFoundation
import ActivityKit
import AlarmKit
import Contacts
import ContactsUI
import CoreLocation
import EventKit
import MapKit
import Speech
import SwiftUI
import UIKit
import UserNotifications
import Vision

/// Settings for the family's own server (server/bus-times.js), read from Info.plist so they are not scattered in the code.
/// WorkerURL: the server address, used until the family types another in Settings. Empty means the built-in default.
/// WorkerToken: the shared secret the server asks for in the header X-App-Token (the Worker secret APP_TOKEN). Empty means send nothing.
enum WorkerConfig {
    static let fallbackURL = "https://doudou-helper.maggiehychen.workers.dev"
    /// The address before the server was renamed. A phone that saved it is moved to fallbackURL when the app starts.
    static let oldURL = "https://mta-bustime.maggiehychen.workers.dev"
    static var url: String { setting("WorkerURL") ?? fallbackURL }
    static var token: String { setting("WorkerToken") ?? "" }

    /// The value, or nil when it is missing, empty or an unfilled "$(NAME)" placeholder.
    private static func setting(_ key: String) -> String? {
        let value = (Bundle.main.object(forInfoDictionaryKey: key) as? String)?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
        return value.isEmpty || value.hasPrefix("$(") ? nil : value
    }

    /// Every request to our own server is made here, so the token header is added in one place.
    static func request(_ url: URL, timeout: TimeInterval) -> URLRequest {
        var request = URLRequest(url: url, timeoutInterval: timeout)
        if !token.isEmpty { request.setValue(token, forHTTPHeaderField: "X-App-Token") }
        return request
    }
}

extension Actions {
    func subwayAlerts() async throws -> String {
        if let subwayFeed, Date().timeIntervalSince(subwayFeed.at) < 180 { return subwayFeed.text }
        let link = URL(string: "https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/camsys%2Fsubway-alerts.json")!
        let (data, _) = try await URLSession.shared.data(for: URLRequest(url: link, timeoutInterval: 8))
        guard let text = String(data: data, encoding: .utf8), text.contains("\"entity\"") else { throw ActionProblem.notFound }
        subwayFeed = (text, Date())
        return text
    }

    /// Asks our own small server (server/bus-times.js), which holds the MTA key.
    func buses() async throws -> [BusTime] {
        let root = try await askServer("/bus", [URLQueryItem(name: "stop", value: store.busStop.trimmingCharacters(in: .whitespaces))], expecting: "buses")
        return (root["buses"] as? [[String: Any]] ?? []).map(Actions.busTime)
    }

    /// The stops nearest to where she is now, with their buses. Nil if the iPhone can't say where that is.
    func nearbyStops(line: String) async throws -> [BusStop]? {
        guard let spot = await whereIsShe.find() else { return nil }
        var query = [
            URLQueryItem(name: "lat", value: String(format: "%.4f", spot.coordinate.latitude)),
            URLQueryItem(name: "lon", value: String(format: "%.4f", spot.coordinate.longitude))
        ]
        if !line.isEmpty { query.append(URLQueryItem(name: "line", value: line)) }
        let root = try await askServer("/near", query, expecting: "stops")
        return (root["stops"] as? [[String: Any]] ?? []).map { stop in
            BusStop(
                id: stop["stop"] as? String ?? "",
                name: stop["name"] as? String ?? "",
                meters: (stop["meters"] as? NSNumber)?.intValue ?? 0,
                buses: (stop["buses"] as? [[String: Any]] ?? []).map(Actions.busTime)
            )
        }
    }

    static func busTime(_ row: [String: Any]) -> BusTime {
        BusTime(line: row["line"] as? String ?? "", to: row["to"] as? String ?? "", minutes: (row["min"] as? NSNumber)?.intValue ?? 0)
    }

    func askServer(_ path: String, _ query: [URLQueryItem], expecting: String) async throws -> [String: Any] {
        var address = store.busServer.trimmingCharacters(in: .whitespaces)
        if !address.lowercased().hasPrefix("http") { address = "https://" + address }
        guard var link = URLComponents(string: address) else { throw ActionProblem.notFound }
        link.path = path
        link.queryItems = query
        guard let url = link.url else { throw ActionProblem.notFound }
        let (data, answer) = try await URLSession.shared.data(for: WorkerConfig.request(url, timeout: 12))
        let root = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] ?? [:]
        if let reason = root["error"] as? String { throw ActionProblem.server(reason) }
        guard root[expecting] != nil else {
            let code = (answer as? HTTPURLResponse)?.statusCode ?? 0
            throw ActionProblem.server("The address answered (\(code)), but not with bus times. Paste the newest bus-times.js into Cloudflare and deploy it.")
        }
        return root
    }
}
