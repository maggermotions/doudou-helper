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

struct BusTime: Identifiable {
    let id = UUID()
    let line: String
    let to: String
    let minutes: Int

    /// Where it's going, without the MTA's extra words: "SELECT BUS FLUSHING MAIN ST STA via KISSENA" is "Flushing Main St".
    var heading: String {
        var words = to
        for extra in ["\\b(select bus( service)?|sbs|ltd|limited|rush|local|express)\\b", "\\s(via|crosstown)\\b.*$", "\\b(sta|station|term|terminal)\\b\\.?\\s*$", "\\s+"] {
            words = words.replacingOccurrences(of: extra, with: " ", options: [.regularExpression, .caseInsensitive]).trimmingCharacters(in: .whitespaces)
        }
        return (words.isEmpty ? to : words).capitalized
    }
}

/// A bus stop near her, with what's coming.
struct BusStop: Identifiable {
    let id: String          // the 6-digit code on the sign
    let name: String
    let meters: Int
    let buses: [BusTime]
    var walk: Int { max(1, Int((Double(meters) * 1.3 / 60).rounded())) }      // minutes, at an easy pace
}
