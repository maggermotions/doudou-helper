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
    /// The three answers on the notification itself. They work without opening the app.
    static func registerMedicineAnswers() {
        let center = UNUserNotificationCenter.current()
        center.delegate = NotificationAnswers.shared
        center.setNotificationCategories([UNNotificationCategory(identifier: "medicine", actions: [
            UNNotificationAction(identifier: "took", title: "✓ 吃了"),
            UNNotificationAction(identifier: "later", title: "等一下"),
            UNNotificationAction(identifier: "skip", title: "这次跳过")
        ], intentIdentifiers: []), UNNotificationCategory(identifier: "task", actions: [
            UNNotificationAction(identifier: "done", title: "✓ 做好了")
        ], intentIdentifiers: [])])
    }

    /// She asked for a bit more time too late in the evening for the hourly ones: one more, in half an hour.
    func remindLater(_ dose: Dose) {
        let hour = Calendar.current.component(.hour, from: Date())
        guard hour >= 21 || hour < 5 else { return }
        let content = medicineContent(dose.reminder, dose.minutes, dose.left, again: true)
        content.userInfo["day"] = dose.day.timeIntervalSince1970          // it may ring after midnight, but it belongs to this day
        UNUserNotificationCenter.current().add(UNNotificationRequest(
            identifier: "later|" + dose.id, content: content,
            trigger: UNTimeIntervalNotificationTrigger(timeInterval: 1800, repeats: false)))
    }

    func dropLater(_ dose: Dose) {
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: ["later|" + dose.id])
    }

    /// Puts every medicine notification in place again. Called when the app opens and after each answer or change.
    /// The main ones repeat forever. The hourly "still waiting" ones cover today and tomorrow, because iOS holds at most 64.
    func scheduleMedicines() {
        medicineRound += 1
        let round = medicineRound
        medicineWork = Task {
            let center = UNUserNotificationCenter.current()
            let waiting = await center.pendingNotificationRequests()
            let shown = await center.deliveredNotifications()
            guard round == medicineRound else { return }
            let old = waiting.map(\.identifier).filter { $0.hasPrefix("med|") }
            let now = Date(), clock = Calendar.current
            let today = store.doses(on: now), tomorrow = store.doses(on: clock.date(byAdding: .day, value: 1, to: now) ?? now)
            var new: [UNNotificationRequest] = []

            for reminder in store.medicines {
                for minutes in reminder.times {
                    let name = "med|\(reminder.id.uuidString)|\(minutes)"
                    let content = medicineContent(reminder, minutes, reminder.meds, again: false)
                    var early = false
                    if let dose = today.first(where: { $0.reminder.id == reminder.id && $0.minutes == minutes }) {
                        early = dose.left.isEmpty && dose.due > now
                    }
                    if early {
                        // Already answered before its time: don't ask today. Plain dates for the next week, until the app sets the repeating one again.
                        for ahead in 1...7 {
                            guard let day = clock.date(byAdding: .day, value: ahead, to: now), reminder.days.contains(clock.component(.weekday, from: day) - 1) else { continue }
                            var parts = clock.dateComponents([.year, .month, .day], from: day)
                            parts.hour = minutes / 60
                            parts.minute = minutes % 60
                            new.append(UNNotificationRequest(identifier: name + "|day\(ahead)", content: content, trigger: UNCalendarNotificationTrigger(dateMatching: parts, repeats: false)))
                        }
                    } else if reminder.days.count == 7 {
                        new.append(UNNotificationRequest(identifier: name + "|all", content: content, trigger: UNCalendarNotificationTrigger(dateMatching: DateComponents(hour: minutes / 60, minute: minutes % 60), repeats: true)))
                    } else {
                        for day in reminder.days {
                            new.append(UNNotificationRequest(identifier: name + "|\(day)", content: content, trigger: UNCalendarNotificationTrigger(dateMatching: DateComponents(hour: minutes / 60, minute: minutes % 60, weekday: day + 1), repeats: true)))
                        }
                    }
                }
            }
            // Every hour until she answers, but never after 10 pm.
            var again: [(Date, Dose)] = []
            for dose in today + tomorrow where !dose.left.isEmpty {
                var minutes = dose.minutes + 60
                while minutes <= 22 * 60 {
                    if let time = clock.date(bySettingHour: minutes / 60, minute: minutes % 60, second: 0, of: dose.day), time > now { again.append((time, dose)) }
                    minutes += 60
                }
            }
            let room = max(0, 60 - new.count - (waiting.count - old.count))
            for (time, dose) in again.sorted(by: { $0.0 < $1.0 }).prefix(room) {
                let parts = clock.dateComponents([.year, .month, .day, .hour, .minute], from: time)
                new.append(UNNotificationRequest(
                    identifier: "med|\(dose.id)|again\(Int(time.timeIntervalSince1970))",
                    content: medicineContent(dose.reminder, dose.minutes, dose.left, again: true),
                    trigger: UNCalendarNotificationTrigger(dateMatching: parts, repeats: false)
                ))
            }
            let names = Set(new.map(\.identifier))
            center.removePendingNotificationRequests(withIdentifiers: old.filter { !names.contains($0) })
            for request in new { try? await center.add(request) }

            // Take answered ones off the lock screen.
            let answered = shown.filter { note in
                guard note.request.identifier.hasPrefix("med|"),
                      let id = (note.request.content.userInfo["reminder"] as? String).flatMap(UUID.init(uuidString:)),
                      let minutes = note.request.content.userInfo["minutes"] as? Int else { return false }
                guard let dose = store.doses(on: note.date).first(where: { $0.reminder.id == id && $0.minutes == minutes }) else { return true }
                return dose.left.isEmpty
            }
            center.removeDeliveredNotifications(withIdentifiers: answered.map(\.request.identifier))
        }
    }

    func medicineContent(_ reminder: MedReminder, _ minutes: Int, _ meds: [Medicine], again: Bool) -> UNMutableNotificationContent {
        let content = UNMutableNotificationContent()
        content.title = again ? "还没记录吃药" : "吃药时间到了"
        content.body = meds.map { $0.note.isEmpty ? $0.name : "\($0.name)（\($0.note)）" }.joined(separator: "、")
        content.sound = .default
        content.categoryIdentifier = "medicine"
        content.threadIdentifier = "medicine"
        content.userInfo = ["reminder": reminder.id.uuidString, "minutes": minutes]
        return content
    }
}

/// Hears which answer she pressed on a medicine notification.
final class NotificationAnswers: NSObject, UNUserNotificationCenterDelegate {
    static let shared = NotificationAnswers()

    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification,
                                withCompletionHandler show: @escaping (UNNotificationPresentationOptions) -> Void) {
        // The alarm backups stay quiet while the app is open, because the alarm itself is already ringing.
        show(["medicine", "task"].contains(notification.request.content.categoryIdentifier) ? [.banner, .list, .sound] : [])
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse,
                                withCompletionHandler done: @escaping () -> Void) {
        let info = response.notification.request.content.userInfo
        let reminder = (info["reminder"] as? String).flatMap(UUID.init(uuidString:)), minutes = info["minutes"] as? Int
        let day = (info["day"] as? Double).map { Date(timeIntervalSince1970: $0) } ?? response.notification.date, answer = response.actionIdentifier
        let task = info["task"] as? String
        DispatchQueue.main.async {
            Task { @MainActor in
                if let task {
                    Assistant.shared.taskAnswered(task, answer: answer)
                } else if let reminder, let minutes {
                    Assistant.shared.medicineAnswered(reminder, minutes, on: day, answer: answer)
                    await Assistant.shared.actions.medicineWork?.value      // iOS may stop the app right after "done"
                }
                done()
            }
        }
    }
}
