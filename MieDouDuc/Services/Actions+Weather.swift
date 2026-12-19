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
    /// Finds the place, fetches its forecast and returns the facts the rules turn into words.
    func weather(_ question: WeatherQuestion) async throws -> [String: Any] {
        var lat = question.lat, lon = question.lon, name = question.placeEn
        if lat == nil || lon == nil {
            // No place named: her home. If that isn't filled in, the city of the iPhone's time zone.
            let zone = (TimeZone.current.identifier.split(separator: "/").last.map(String.init) ?? "New York").replacingOccurrences(of: "_", with: " ")
            let address = !question.place.isEmpty ? question.place : !store.homeAddress.isEmpty ? store.homeAddress : zone
            let found = try await CLGeocoder().geocodeAddressString(address, in: nil, preferredLocale: Locale(identifier: "en_US"))
            guard let spot = found.first, let point = spot.location else { throw ActionProblem.notFound }
            lat = point.coordinate.latitude
            lon = point.coordinate.longitude
            let region = spot.isoCountryCode == "US" ? spot.administrativeArea : spot.country
            name = [spot.subLocality ?? spot.locality ?? spot.name, region].compactMap { $0 }.joined(separator: ", ")
        }
        var link = URLComponents(string: "https://api.open-meteo.com/v1/forecast")!
        link.queryItems = [
            URLQueryItem(name: "latitude", value: String(format: "%.2f", lat ?? 0)),
            URLQueryItem(name: "longitude", value: String(format: "%.2f", lon ?? 0)),
            URLQueryItem(name: "current", value: "temperature_2m,weather_code"),
            URLQueryItem(name: "daily", value: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max"),
            URLQueryItem(name: "hourly", value: "temperature_2m,weather_code,precipitation_probability"),
            URLQueryItem(name: "temperature_unit", value: store.celsius ? "celsius" : "fahrenheit"),
            URLQueryItem(name: "timezone", value: "auto"),
            URLQueryItem(name: "forecast_days", value: "8")
        ]
        let (data, _) = try await URLSession.shared.data(for: URLRequest(url: link.url!, timeoutInterval: 12))
        func numbers(_ value: Any?) -> [Double] { (value as? [Any] ?? []).map { ($0 as? NSNumber)?.doubleValue ?? 0 } }
        guard let root = try JSONSerialization.jsonObject(with: data) as? [String: Any],
              let current = root["current"] as? [String: Any],
              let daily = root["daily"] as? [String: Any],
              let temp = (current["temperature_2m"] as? NSNumber)?.doubleValue else { throw ActionProblem.notFound }
        let highs = numbers(daily["temperature_2m_max"]), lows = numbers(daily["temperature_2m_min"])
        let codes = numbers(daily["weather_code"]), rain = numbers(daily["precipitation_probability_max"])
        let day = question.day
        guard highs.indices.contains(day), lows.indices.contains(day), codes.indices.contains(day) else { throw ActionProblem.notFound }
        // Today: the next 12 hours. Another day: 8 in the morning to 9 at night. Times are the place's own.
        let hourly = root["hourly"] as? [String: Any] ?? [:]
        let times = hourly["time"] as? [String] ?? [], dates = daily["time"] as? [String] ?? []
        let hourTemps = numbers(hourly["temperature_2m"]), hourCodes = numbers(hourly["weather_code"]), hourRain = numbers(hourly["precipitation_probability"])
        let thisHour = String((current["time"] as? String ?? "").prefix(13))      // "2026-12-15T23"
        var hours: [[String: Any]] = []
        for (index, time) in times.enumerated() where hourTemps.indices.contains(index) && hourCodes.indices.contains(index) {
            let hour = Int(time.dropFirst(11).prefix(2)) ?? 0
            if day == 0 {
                guard !thisHour.isEmpty, String(time.prefix(13)) >= thisHour, hours.count < 12 else { continue }
            } else {
                guard dates.indices.contains(day), time.hasPrefix(dates[day]), (8...21).contains(hour) else { continue }
            }
            hours.append(["h": hour, "temp": hourTemps[index], "code": Int(hourCodes[index]), "rain": hourRain.indices.contains(index) ? hourRain[index] : 0])
        }
        let nowCode = (current["weather_code"] as? NSNumber)?.doubleValue ?? codes[day]
        return [
            "place": question.place, "placeEn": name, "day": day, "temp": temp, "hi": highs[day], "lo": lows[day],
            "code": Int(day == 0 ? nowCode : codes[day]), "rain": rain.indices.contains(day) ? rain[day] : 0,
            "unit": store.celsius ? "C" : "F", "mandarin": store.mandarin, "hours": hours,
            "lat": lat ?? 0, "lon": lon ?? 0, "asked": question.umbrella
        ]
    }

    func exchangeRate(from: String, to: String) async throws -> Double {
        if let known = rates[from + to], Date().timeIntervalSince(known.at) < 3600 { return known.rate }
        guard let link = URL(string: "https://api.frankfurter.dev/v2/rates?base=\(from)&quotes=\(to)") else { throw ActionProblem.notFound }
        let (data, _) = try await URLSession.shared.data(for: URLRequest(url: link, timeoutInterval: 8))
        guard let rows = try JSONSerialization.jsonObject(with: data) as? [[String: Any]],
              let rate = (rows.first { $0["quote"] as? String == to }?["rate"] as? NSNumber)?.doubleValue, rate > 0 else { throw ActionProblem.notFound }
        rates[from + to] = (rate: rate, at: Date())
        return rate
    }

    static let places = [
        "唐人街": "Chinatown, Manhattan, New York", "华埠": "Chinatown, Manhattan, New York", "法拉盛": "Flushing-Main St, Queens, New York", "缅街": "Main St, Flushing, New York",
        "八大道": "8 Av & 60 St, Brooklyn, New York", "布鲁克林": "Brooklyn, New York", "布碌仑": "Brooklyn, New York", "曼哈顿": "Manhattan, New York", "皇后区": "Queens, New York",
        "艾姆赫斯特": "Elmhurst, Queens, New York", "时代广场": "Times Square, New York", "中央公园": "Central Park, New York"
    ]

    static func inEnglish(_ place: String) -> String? {
        let name = place.simplified.trimmingCharacters(in: .whitespaces)
        if let known = places[name] { return known }
        return name.unicodeScalars.contains { (0x4E00...0x9FFF).contains($0.value) } ? nil : name
    }

    /// The time zone of a place, with its English name.
    func timeZone(of place: String) async -> (name: String, zone: TimeZone)? {
        let found = try? await CLGeocoder().geocodeAddressString(place, in: nil, preferredLocale: Locale(identifier: "en_US"))
        guard let spot = found?.first, let zone = spot.timeZone else { return nil }
        return (spot.locality ?? spot.administrativeArea ?? spot.country ?? place, zone)
    }
}
