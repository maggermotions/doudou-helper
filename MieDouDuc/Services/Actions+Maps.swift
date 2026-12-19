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

extension Actions {
    /// The same bus or subway trip for the Transit app, or nil when Google Maps should handle it:
    /// driving, walking, or a place whose name is still in Chinese, which Transit may not find.
    func transitLink(for url: URL) -> URL? {
        guard store.useTransit, url.fragment == nil, url.host == "www.google.com", let parts = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return nil }
        func item(_ name: String) -> String? { parts.queryItems?.first { $0.name == name }?.value }
        if parts.path.hasPrefix("/maps/search"), item("query") == "bus stop" { return URL(string: "transit://") }      // opens on nearby lines
        guard parts.path.hasPrefix("/maps/dir"), item("travelmode") == "transit", let to = item("destination").flatMap(Actions.inEnglish) else { return nil }
        var link = URLComponents()
        link.scheme = "transit"
        link.host = "directions"
        link.queryItems = [URLQueryItem(name: "to", value: to)]
        if let start = item("origin") {
            guard let from = Actions.inEnglish(start) else { return nil }
            link.queryItems?.append(URLQueryItem(name: "from", value: from))
        }
        return link.url
    }

    /// Uber only fills in the trip when it gets the exact spot on the map, not just the words of the address.
    func uberLink(for url: URL) async -> URL {
        guard url.host == "m.uber.com", var parts = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return url }
        for end in ["pickup", "dropoff"] {
            guard let address = parts.queryItems?.first(where: { $0.name == end + "[formatted_address]" })?.value, let spot = await exactSpot(address) else { continue }
            parts.queryItems?.append(URLQueryItem(name: end + "[latitude]", value: String(format: "%.6f", spot.latitude)))
            parts.queryItems?.append(URLQueryItem(name: end + "[longitude]", value: String(format: "%.6f", spot.longitude)))
            parts.queryItems?.append(URLQueryItem(name: end + "[nickname]", value: address.components(separatedBy: ",").first ?? address))
        }
        return parts.url ?? url
    }

    /// Where an address is. "Target, 40-24 College Point Blvd, Flushing": without the shop's name if that's what confuses it.
    func exactSpot(_ address: String) async -> CLLocationCoordinate2D? {
        let near = await whereIsShe.find().map { CLCircularRegion(center: $0.coordinate, radius: 50000, identifier: "near her") }
        var tries = [address]
        if let comma = address.firstIndex(of: ",") { tries.append(String(address[address.index(after: comma)...]).trimmingCharacters(in: .whitespaces)) }
        for words in tries where words.rangeOfCharacter(from: .decimalDigits) != nil || words == address {
            let found = try? await CLGeocoder().geocodeAddressString(words, in: near, preferredLocale: nil)
            if let spot = found?.first?.location?.coordinate { return spot }
        }
        return nil
    }

    /// The same place or trip in the map app the family prefers, or the one she just named.
    func mapLink(for url: URL) -> URL {
        guard url.host == "www.google.com", url.path.hasPrefix("/maps"), var parts = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return url }
        parts.fragment = nil
        guard url.fragment == "apple" || (store.appleMaps && url.fragment != "google") else { return parts.url ?? url }
        func item(_ name: String) -> String? { parts.queryItems?.first { $0.name == name }?.value }
        var link = URLComponents()
        link.scheme = "https"
        link.host = "maps.apple.com"
        link.path = "/"
        if parts.path.hasPrefix("/maps/dir") {
            let way = ["transit": "r", "driving": "d", "walking": "w"][item("travelmode") ?? ""] ?? "d"
            link.queryItems = [URLQueryItem(name: "daddr", value: item("destination")), URLQueryItem(name: "dirflg", value: way)]
            if let start = item("origin") { link.queryItems?.append(URLQueryItem(name: "saddr", value: start)) }
        } else if let words = item("query") {
            link.queryItems = [URLQueryItem(name: "q", value: words.replacingOccurrences(of: " near me", with: "").replacingOccurrences(of: " 附近", with: ""))]
        }
        return link.url ?? url
    }

    /// Stores, restaurants and offices around her, from Apple Maps, nearest first. Nothing found or no internet: an empty list.
    func findPlaces(_ words: String) async -> [[String: Any]] {
        guard let spot = await whereIsShe.find() else { return [] }
        let request = MKLocalSearch.Request()
        request.naturalLanguageQuery = words
        request.resultTypes = .pointOfInterest
        request.region = MKCoordinateRegion(center: spot.coordinate, latitudinalMeters: 12000, longitudinalMeters: 12000)
        let search = MKLocalSearch(request: request)
        let limit = Task {
            try? await Task.sleep(for: .seconds(5))
            if !Task.isCancelled { search.cancel() }
        }
        defer { limit.cancel() }
        guard let answer = try? await search.start() else { return [] }
        var rows: [(far: Double, row: [String: Any])] = []
        for item in answer.mapItems.prefix(15) {
            let mark = item.placemark
            guard let name = item.name, let postal = mark.postalAddress else { continue }
            let far = mark.location?.distance(from: spot) ?? 0
            if far > 60000 { continue }
            let address = [postal.street, postal.city, postal.state].filter { !$0.isEmpty }.joined(separator: ", ")
            let miles = far / 1609.34
            let distance = miles < 10 ? String(format: "%.1f mi", miles) : "\(Int(miles)) mi"
            let note = postal.street.isEmpty ? distance : postal.street + " · " + distance
            let row: [String: Any] = ["names": [name], "address": address, "note": note]
            rows.append((far: far, row: row))
        }
        rows.sort { $0.far < $1.far }
        return rows.prefix(8).map { $0.row }
    }
}
