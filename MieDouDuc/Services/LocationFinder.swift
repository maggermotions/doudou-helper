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

/// Where she is right now. Asks for permission the first time, and only when a bus question needs it.
@MainActor
final class LocationFinder: NSObject, CLLocationManagerDelegate {
    private let manager = CLLocationManager()
    private var waiting: [CheckedContinuation<CLLocation?, Never>] = []

    func find() async -> CLLocation? {
        if let last = manager.location, Date().timeIntervalSince(last.timestamp) < 60 { return last }
        if manager.authorizationStatus == .denied || manager.authorizationStatus == .restricted { return nil }
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyNearestTenMeters
        return await withCheckedContinuation { next in
            waiting.append(next)
            if manager.authorizationStatus == .notDetermined {
                manager.requestWhenInUseAuthorization()
            } else {
                manager.requestLocation()
            }
            let limit: Double = manager.authorizationStatus == .notDetermined ? 60 : 15      // longer while she reads the question
            Task {                                   // never leave her waiting
                try? await Task.sleep(for: .seconds(limit))
                finish(nil)
            }
        }
    }

    private func finish(_ spot: CLLocation?) {
        let all = waiting
        waiting = []
        for next in all { next.resume(returning: spot) }
    }

    // iOS calls these on the main thread, where the manager was made.
    nonisolated func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        MainActor.assumeIsolated {
            guard !waiting.isEmpty else { return }
            switch self.manager.authorizationStatus {
            case .notDetermined: break
            case .denied, .restricted: finish(nil)
            default: self.manager.requestLocation()
            }
        }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        let spot = locations.last
        MainActor.assumeIsolated { finish(spot) }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        MainActor.assumeIsolated { finish(nil) }
    }
}
