import CoreLocation
import Foundation
import MapKit

/// The way somewhere by bus and subway. Our own server asks Transit for it and gets two spots on the map, never a name or an address.
extension Actions {
    typealias Spot = (lat: Double, lon: Double, name: String)

    /// Neighborhoods a map search often gets wrong, above all in Chinese.
    private static let known: [(names: [String], spot: Spot)] = [
        (["唐人街", "华埠", "曼哈顿唐人街", "chinatown"], (40.7158, -73.9985, "Chinatown, Manhattan")),
        (["法拉盛", "flushing", "缅街", "main street flushing"], (40.7596, -73.8301, "Flushing Main St")),
        (["时代广场", "时报广场", "times square"], (40.7580, -73.9855, "Times Square")),
        (["中央公园", "central park"], (40.7681, -73.9819, "Central Park, Columbus Circle")),
        (["八大道", "布鲁克林八大道", "日落公园", "sunset park"], (40.6353, -74.0098, "8th Avenue, Brooklyn"))
    ]

    func spot(_ words: String) async -> Spot? {
        let plain = words.simplified.lowercased().trimmingCharacters(in: .whitespaces)
        if let hit = Actions.known.first(where: { $0.names.contains(plain) }) { return hit.spot }
        if words.rangeOfCharacter(from: .decimalDigits) != nil, let exact = await exactSpot(words) { return (exact.latitude, exact.longitude, words) }
        let middle = CLLocation(latitude: 40.74, longitude: -73.90)
        let request = MKLocalSearch.Request()
        request.naturalLanguageQuery = words
        request.resultTypes = [.address, .pointOfInterest]
        request.region = MKCoordinateRegion(center: middle.coordinate, latitudinalMeters: 60000, longitudinalMeters: 60000)
        let search = MKLocalSearch(request: request)
        let limit = Task {
            try? await Task.sleep(for: .seconds(6))
            if !Task.isCancelled { search.cancel() }
        }
        defer { limit.cancel() }
        guard let item = try? await search.start().mapItems.first, let place = item.placemark.location, place.distance(from: middle) < 80000 else { return nil }
        let street = item.placemark.postalAddress?.street ?? "", city = item.placemark.postalAddress?.city ?? ""
        let name = [item.name ?? words, street.isEmpty ? city : street].filter { !$0.isEmpty }
        return (place.coordinate.latitude, place.coordinate.longitude, name.count == 2 && name[0] == name[1] ? name[0] : name.joined(separator: ", "))
    }

    func here() async -> Spot? {
        await whereIsShe.find().map { ($0.coordinate.latitude, $0.coordinate.longitude, "") }
    }

    /// On foot, from Apple Maps: free, no key, and nothing leaves the phone but the two spots. Each turn in Apple's own words, and the meters to the next one.
    func walk(from start: Spot, to goal: Spot) async -> (turns: [[String: Any]], minutes: Int)? {
        let request = MKDirections.Request()
        request.source = MKMapItem(placemark: MKPlacemark(coordinate: CLLocationCoordinate2D(latitude: start.lat, longitude: start.lon)))
        request.destination = MKMapItem(placemark: MKPlacemark(coordinate: CLLocationCoordinate2D(latitude: goal.lat, longitude: goal.lon)))
        request.transportType = .walking
        let directions = MKDirections(request: request)
        let limit = Task {
            try? await Task.sleep(for: .seconds(8))
            if !Task.isCancelled { directions.cancel() }
        }
        defer { limit.cancel() }
        guard let route = try? await directions.calculate().routes.first else { return nil }
        let turns: [[String: Any]] = route.steps.map { ["text": $0.instructions, "m": $0.distance] }
        return (turns, Int((route.expectedTravelTime / 60).rounded()))
    }

    func ways(from start: Spot, to goal: Spot) async throws -> [[String: Any]] {
        func pair(_ spot: Spot) -> String { String(format: "%.4f,%.4f", spot.lat, spot.lon) }
        let root = try await askServer("/way", [URLQueryItem(name: "from", value: pair(start)), URLQueryItem(name: "to", value: pair(goal))], expecting: "ways")
        return root["ways"] as? [[String: Any]] ?? []
    }
}
