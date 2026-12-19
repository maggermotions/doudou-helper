import CoreLocation
import Foundation

/// Whether the sun is down, worked out on the iPhone. Nothing is asked or sent.
@MainActor
enum Sun {
    private static let places = CLLocationManager()

    /// Uses where she last was, if the bus has already been allowed to ask. Otherwise New York, or the middle of the iPhone's time zone.
    static func isDown(_ date: Date) -> Bool {
        if let spot = places.location?.coordinate { return height(date, spot.latitude, spot.longitude) < -0.833 }
        let zone = TimeZone.current
        if zone.identifier == "America/New_York" { return height(date, 40.75, -73.85) < -0.833 }
        return height(date, 35, (Double(zone.secondsFromGMT(for: date)) - zone.daylightSavingTimeOffset(for: date)) / 240) < -0.833
    }

    /// How high the sun stands, in degrees. -0.833 is the moment of sunset.
    nonisolated static func height(_ date: Date, _ latitude: Double, _ longitude: Double) -> Double {
        let turn = Double.pi / 180
        let days = date.timeIntervalSince1970 / 86400 - 10957.5
        let mean = (280.460 + 0.9856474 * days) * turn, anomaly = (357.528 + 0.9856003 * days) * turn
        let along = mean + (1.915 * sin(anomaly) + 0.020 * sin(2 * anomaly)) * turn, tilt = 23.439 * turn
        let ascent = atan2(cos(tilt) * sin(along), cos(along)), up = asin(sin(tilt) * sin(along))
        let hour = ((18.697374558 + 24.06570982441908 * days).truncatingRemainder(dividingBy: 24) * 15 + longitude) * turn - ascent
        return asin(sin(latitude * turn) * sin(up) + cos(latitude * turn) * cos(up) * cos(hour)) / turn
    }
}
