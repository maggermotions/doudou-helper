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
        let data = try await Web.get(link.url!)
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

    // MARK: Exchange rates: fetched at most once a day, kept on the iPhone for when there's no internet.

    /// What 1 US dollar buys, by currency code, and the day it was fetched. Today's if there is internet, else the last one saved.
    func usdRates() async -> (rates: [String: Double], day: Date)? {
        let saved = Actions.savedRates()
        if let saved, Calendar.current.isDateInToday(saved.day) { return saved }
        var fresh = await Actions.ratesFromFxRatesAPI()
        if fresh == nil { fresh = await Actions.ratesFromFrankfurter() }
        guard let fresh else { return saved }
        let day = Date()
        UserDefaults.standard.set(["rates": fresh, "day": day] as [String: Any], forKey: Actions.ratesKey)
        return (rates: fresh, day: day)
    }

    func exchangeRate(from: String, to: String) async throws -> (rate: Double, day: Date) {
        guard let table = await usdRates(), let have = table.rates[from], let want = table.rates[to], have > 0, want > 0 else { throw ActionProblem.notFound }
        return (rate: want / have, day: table.day)
    }

    private static let ratesKey = "usdRates"

    private static func savedRates() -> (rates: [String: Double], day: Date)? {
        guard let saved = UserDefaults.standard.dictionary(forKey: ratesKey),
              let rates = saved["rates"] as? [String: Double], let day = saved["day"] as? Date else { return nil }
        return (rates: rates, day: day)
    }

    /// First choice: free, no key, already counted from 1 US dollar.
    private static func ratesFromFxRatesAPI() async -> [String: Double]? {
        guard let link = URL(string: "https://api.fxratesapi.com/latest"),
              let data = try? await Web.get(link, wait: .quick),
              let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let found = json["rates"] as? [String: NSNumber], found["CNY"] != nil else { return nil }
        var rates = found.mapValues { $0.doubleValue }
        rates["USD"] = 1
        return rates
    }

    /// Spare source (central bank rates): may lack a few currencies.
    private static func ratesFromFrankfurter() async -> [String: Double]? {
        guard let link = URL(string: "https://api.frankfurter.dev/v2/rates?base=USD"),
              let data = try? await Web.get(link, wait: .quick),
              let rows = try? JSONSerialization.jsonObject(with: data) as? [[String: Any]] else { return nil }
        var rates = ["USD": 1.0]
        for row in rows {
            if let code = row["quote"] as? String, let rate = (row["rate"] as? NSNumber)?.doubleValue { rates[code] = rate }
        }
        return rates["CNY"] == nil ? nil : rates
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
