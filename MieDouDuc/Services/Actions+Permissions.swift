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
    func allowNotifications() async -> Bool {
        (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound])) == true
    }

    /// What stops her reminders from reaching her, for the red bar on the home screen. Empty when all is well.
    func whatIsOff() async -> [String] {
        var off: [String] = []
        let settings = await UNUserNotificationCenter.current().notificationSettings()
        let repeating = await openTasks().contains { $0["ours"] != nil }
        if (!store.medicines.isEmpty || repeating) && (settings.authorizationStatus != .authorized || settings.alertSetting == .disabled) { off.append("Notifications") }
        if !store.alarms.isEmpty && AlarmManager.shared.authorizationState == .denied { off.append("Alarms") }
        return off
    }

    /// Asks for everything at once, so a family member can approve it before handing the phone over.
    /// Returns the names of anything that was refused.

    enum Permission: String, CaseIterable, Identifiable {
        case microphone, speech, notifications, alarms, reminders, location, camera, contacts
        var id: String { rawValue }

        var words: (name: String, why: String, icon: String) {
            switch self {
            case .microphone: return ("Microphone", "To hear her", "mic.fill")
            case .speech: return ("Speech Recognition", "To understand what she says", "waveform")
            case .notifications: return ("Notifications", "Medicine reminders", "bell.fill")
            case .alarms: return ("Alarms", "Wake-up alarms that ring in silent mode", "alarm.fill")
            case .reminders: return ("Reminders", "Her to-do and shopping list", "checklist")
            case .location: return ("Location", "Buses near her", "location.fill")
            case .camera: return ("Camera", "Reading menus and labels", "camera.fill")
            case .contacts: return ("Contacts", "Directions to family and doctors", "person.crop.circle.fill")
            }
        }
    }
    enum Answer { case yes, no, notAsked }

    func answer(for permission: Permission) async -> Answer {
        switch permission {
        case .microphone:
            let now = AVAudioApplication.shared.recordPermission
            return now == .granted ? .yes : now == .denied ? .no : .notAsked
        case .speech:
            let now = SFSpeechRecognizer.authorizationStatus()
            return now == .authorized ? .yes : now == .notDetermined ? .notAsked : .no
        case .notifications:
            let now = await UNUserNotificationCenter.current().notificationSettings().authorizationStatus
            return now == .authorized ? .yes : now == .notDetermined ? .notAsked : .no
        case .alarms:
            let now = AlarmManager.shared.authorizationState
            return now == .authorized ? .yes : now == .notDetermined ? .notAsked : .no
        case .reminders:
            let now = EKEventStore.authorizationStatus(for: .reminder)
            return now == .fullAccess ? .yes : now == .notDetermined ? .notAsked : .no
        case .location:
            let now = CLLocationManager().authorizationStatus
            return now == .authorizedWhenInUse || now == .authorizedAlways ? .yes : now == .notDetermined ? .notAsked : .no
        case .camera:
            let now = AVCaptureDevice.authorizationStatus(for: .video)
            return now == .authorized ? .yes : now == .notDetermined ? .notAsked : .no
        case .contacts:
            let now = CNContactStore.authorizationStatus(for: .contacts)
            return now == .authorized || now == .limited ? .yes : now == .notDetermined ? .notAsked : .no
        }
    }

    func ask(for permission: Permission) async {
        switch permission {
        case .microphone: _ = await AVAudioApplication.requestRecordPermission()
        case .speech: _ = await askForSpeech()
        case .notifications: _ = await allowNotifications()
        case .alarms: _ = try? await AlarmManager.shared.requestAuthorization()
        case .reminders: _ = try? await events.requestFullAccessToReminders()
        case .location: _ = await whereIsShe.find()
        case .camera: _ = await AVCaptureDevice.requestAccess(for: .video)
        case .contacts:
            _ = try? await CNContactStore().requestAccess(for: .contacts)
            peopleRead = .distantPast
        }
    }

    func askForPermissions() async -> [String] {
        var refused: [String] = []
        if !(await AVAudioApplication.requestRecordPermission()) { refused.append("Microphone") }
        if !(await askForSpeech()) { refused.append("Speech Recognition") }
        if (try? await AlarmManager.shared.requestAuthorization()) != .authorized { refused.append("Alarms") }
        if (try? await events.requestFullAccessToReminders()) != true { refused.append("Reminders") }
        if (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound])) != true { refused.append("Notifications") }
        if !(await AVCaptureDevice.requestAccess(for: .video)) { refused.append("Camera") }
        if await answer(for: .location) == .notAsked { await ask(for: .location) }
        if await answer(for: .location) != .yes { refused.append("Location") }
        return refused
    }
}

func askForSpeech() async -> Bool {
    await withCheckedContinuation { next in
        SFSpeechRecognizer.requestAuthorization { next.resume(returning: $0 == .authorized) }
    }
}
