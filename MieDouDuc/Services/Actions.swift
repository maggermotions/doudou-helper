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

enum ActionProblem: Error {
    case alarmsNotAllowed, remindersNotAllowed, notFound, server(String)

    /// What the server answers when it runs an older version than the app. Code compares against this, never against the sentence.
    static let outdatedServer = "The server is older than the app. Check the Server deploy on GitHub (Actions)."
}

/// Does things on the iPhone: alarms, Reminders, opening other apps.
@MainActor
final class Actions {
    let events = EKEventStore()
    let store = Store.shared
    let whereIsShe = LocationFinder()

    var taskRound = 0

    var medicineWork: Task<Void, Never>?      // the latest round, for whoever must wait until it's done
    var medicineRound = 0

    // MARK: Exchange rates (frankfurter.dev: free, no key; central bank rates, updated daily)

    var rates: [String: (rate: Double, at: Date)] = [:]

    // MARK: Subway changes (the MTA's public list, no key needed)

    var subwayFeed: (text: String, at: Date)?

    // MARK: People with an address, from Contacts. Used only on this iPhone.

    var people: [[String: Any]] = []
    var faces: [String: Data] = [:]          // their pictures, by name
    var peopleRead = Date.distantPast

    var withoutAddress: [[String]] = []      // in Contacts, but with no address written there
    var phones: [[String: Any]] = []         // everybody with a number, for calling
    let chooser = ContactChooser()
    let newContactCloser = NewContactCloser()

}
